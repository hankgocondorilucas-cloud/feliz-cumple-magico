import { put } from '@vercel/blob';

export const config = {
  runtime: 'nodejs',
};

export default async function handler(request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const dataUrl = body?.dataUrl;

    if (
      typeof dataUrl !== 'string' ||
      !/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(dataUrl)
    ) {
      return new Response(JSON.stringify({ error: 'Formato de imagen no válido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const base64 = dataUrl.split(',')[1];
    const bytes = Buffer.from(base64, 'base64');

    if (bytes.length > 2 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: 'La imagen es demasiado grande' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const fileName = `birthday-${Date.now()}-${crypto.randomUUID()}.jpg`;
    const blob = await put(fileName, bytes, {
      access: 'public',
      contentType: 'image/jpeg',
      addRandomSuffix: true,
    });

    return new Response(JSON.stringify({ url: blob.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Image upload failed:', error);
    return new Response(JSON.stringify({ error: 'No se pudo subir la imagen' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
