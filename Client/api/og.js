export default async function handler(req, res) {
  const { id } = req.query;
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host || 'localhost';
  const baseUrl = `${protocol}://${host}`;
  const apiBase = process.env.VITE_API_BASE || 'http://localhost:4000';

  try {
    // 1. Fetch the raw index.html that Vercel serves for the SPA
    // We add a cache-buster or just fetch the root path
    const htmlRes = await fetch(`${baseUrl}/`);
    let html = await htmlRes.text();

    // 2. Fetch the product details to populate OG tags
    const productRes = await fetch(`${apiBase}/api/products/${id}`);
    if (productRes.ok) {
      const product = await productRes.json();
      
      const title = product.title || 'Jessi Collections';
      const description = product.description ? product.description.substring(0, 160) : 'Lets talk about fashion. Best products at best prices.';
      
      let imageUrl = `${baseUrl}/logo.jpg`;
      if (product.images && product.images.length > 0) {
        let rawUrl = product.images[0];
        // Ensure https
        if (rawUrl.startsWith('http://')) {
          rawUrl = rawUrl.replace('http://', 'https://');
        }
        
        if (rawUrl.includes("cloudinary.com")) {
          const uploadSegment = "/upload/";
          const uploadIndex = rawUrl.indexOf(uploadSegment);
          if (uploadIndex !== -1) {
            const preUpload = rawUrl.substring(0, uploadIndex + uploadSegment.length);
            const postUpload = rawUrl.substring(uploadIndex + uploadSegment.length);
            const segments = postUpload.split("/");
            if (segments.length > 0) {
              const isVersion = /^v\d+$/.test(segments[0]);
              // Use w_600,h_600 for optimal WhatsApp preview size (<300KB) and force f_jpg
              const transformation = "w_600,h_600,c_fill,f_jpg,q_auto";
              if (isVersion) {
                imageUrl = `${preUpload}${transformation}/${postUpload}`;
              } else {
                const restOfUrl = segments.slice(1).join("/");
                imageUrl = `${preUpload}${transformation}/${restOfUrl}`;
              }
            }
          }
        } else {
          imageUrl = rawUrl;
        }
      }

      // 3. Replace the placeholder meta tags with product-specific ones
      html = html.replace(/<title>.*?<\/title>/, `<title>${title} | Jessi Collections</title>`);
      html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
      html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`);
      html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${imageUrl}" />\n    <meta property="og:image:width" content="600" />\n    <meta property="og:image:height" content="600" />\n    <meta property="og:image:type" content="image/jpeg" />`);
      html = html.replace(/<meta property="twitter:title" content="[^"]*"\s*\/?>/, `<meta property="twitter:title" content="${title}" />`);
      html = html.replace(/<meta property="twitter:description" content="[^"]*"\s*\/?>/, `<meta property="twitter:description" content="${description}" />`);
      html = html.replace(/<meta property="twitter:image" content="[^"]*"\s*\/?>/, `<meta property="twitter:image" content="${imageUrl}" />`);
    }

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).send(html);
  } catch (error) {
    console.error('Error generating OG tags:', error);
    // On error, just try to redirect or send a basic fallback
    return res.redirect(302, '/');
  }
}
