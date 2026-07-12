import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const BUCKET = 'project-images'; // The bucket name used in useImageUpload.ts

async function processImage(url) {
  if (!url || typeof url !== 'string' || !url.startsWith(supabaseUrl)) return url;
  if (url.toLowerCase().endsWith('.webp')) return url; // Sudah webp, skip
  
  // Ekstrak nama file asli dari URL
  const filename = url.split('/').pop().split('?')[0];
  console.log(`  -> Mendownload ${filename}...`);
  
  try {
    const { data, error } = await supabase.storage.from(BUCKET).download(filename);
    if (error) throw error;
    
    const buffer = Buffer.from(await data.arrayBuffer());
    const originalSize = (buffer.length / 1024 / 1024).toFixed(2);
    
    // Skip jika file sudah cukup kecil atau gagal diload sharp
    console.log(`  -> Mengompres ${filename} (ukuran asli: ${originalSize} MB)...`);
    const webpBuffer = await sharp(buffer)
      .resize(1920, null, { withoutEnlargement: true }) // Maksimal width 1920px
      .webp({ quality: 80 }) // Kompres ke WebP 80% quality
      .toBuffer();
      
    const newSize = (webpBuffer.length / 1024 / 1024).toFixed(2);
    const newFilename = filename.replace(/\.[^/.]+$/, "") + '-compressed-' + Date.now() + '.webp';
    
    console.log(`  -> Mengupload ${newFilename} (ukuran baru: ${newSize} MB)...`);
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(newFilename, webpBuffer, {
      contentType: 'image/webp',
      upsert: false
    });
    
    if (uploadError) throw uploadError;
    
    // Hapus gambar lama agar tidak menuhin storage
    console.log(`  -> Menghapus gambar lama...`);
    await supabase.storage.from(BUCKET).remove([filename]);
    
    const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(newFilename);
    return publicUrl;
  } catch (err) {
    console.error(`  -> [Error] gagal memproses ${filename}:`, err.message);
    return url; // Kembalikan URL asli jika gagal agar data tidak rusak
  }
}

async function run() {
  console.log('Mulai migrasi gambar Supabase...');
  console.log('Mengambil data projects...');
  const { data: projects, error } = await supabase.from('projects').select('*');
  
  if (error) {
    console.error("Gagal mengambil data projects:", error);
    process.exit(1);
  }
  
  if (!projects || projects.length === 0) {
    console.log("Tidak ada project ditemukan.");
    return;
  }
  
  for (const project of projects) {
    console.log(`\n=== Memproses Project: ${project.title} ===`);
    
    let updated = false;
    const newProject = { ...project };
    
    // 1. Proses gambar utama (image)
    if (newProject.image && typeof newProject.image === 'string' && !newProject.image.toLowerCase().endsWith('.webp')) {
      console.log('Memproses cover image...');
      const newUrl = await processImage(newProject.image);
      if (newUrl !== newProject.image) {
        newProject.image = newUrl;
        updated = true;
      }
    }
    
    // 2. Proses gallery (array of strings)
    if (newProject.gallery && Array.isArray(newProject.gallery) && newProject.gallery.length > 0) {
      console.log('Memproses gallery...');
      const newGallery = [];
      for (const imgUrl of newProject.gallery) {
        if (imgUrl && typeof imgUrl === 'string' && !imgUrl.toLowerCase().endsWith('.webp')) {
          const newUrl = await processImage(imgUrl);
          if (newUrl !== imgUrl) updated = true;
          newGallery.push(newUrl);
        } else {
          newGallery.push(imgUrl);
        }
      }
      newProject.gallery = newGallery;
    }
    
    // 3. Update database jika ada yang berubah
    if (updated) {
      console.log(`Menyimpan perubahan ke database untuk: ${project.title}...`);
      const { error: updateError } = await supabase.from('projects')
        .update({
          image: newProject.image,
          gallery: newProject.gallery
        })
        .eq('id', project.id);
        
      if (updateError) {
        console.error("Gagal menyimpan ke database:", updateError);
      } else {
        console.log('Berhasil update!');
      }
    } else {
      console.log('Tidak ada gambar yang perlu dikompres (sudah webp atau tidak ada).');
    }
  }
  
  console.log('\n=== Semua gambar berhasil diproses! ===');
}

run().catch(console.error);
