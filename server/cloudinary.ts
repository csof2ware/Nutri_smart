import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImageToCloudinary(imageBuffer: Buffer, folder: string = 'nutriia'): Promise<string> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 900, crop: 'limit' },
          { quality: 'auto:good' },
        ],
      },
      (error, result) => {
        if (error) {
          reject(new Error('Erro ao fazer upload da imagem: ' + error.message));
        } else if (result) {
          resolve(result.secure_url);
        } else {
          reject(new Error('Erro desconhecido ao fazer upload'));
        }
      }
    ).end(imageBuffer);
  });
}
