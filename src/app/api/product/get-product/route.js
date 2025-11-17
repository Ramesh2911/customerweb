import { NextResponse } from 'next/server'
import { createConnection } from '@/configs/dbConnect'
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "@/configs/awsConfig.js";
import { GetObjectCommand } from "@aws-sdk/client-s3";

async function getImageUrl(key) {
  if (!key) return null;
  const cleanedKey = key.replace(/^https?:\/\/[^/]+\/[^/]+\//, "");

  const command = new GetObjectCommand({
    Bucket: "deligo.image",
    Key: cleanedKey, 
  });

  return await getSignedUrl(s3, command, { expiresIn: 3600 });
}

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { vendorId } = reqBody
    const db = await createConnection()

    //console.log('Fetching products for vendor ID:', vendorId)

    const sql =
      'SELECT hr_product.*, hr_category.category_name FROM hr_product LEFT JOIN hr_category ON hr_product.product_sub_cat = hr_category.cid WHERE hr_product.vendor_id =? AND hr_product.is_active = 1 ORDER BY hr_product.product_name ASC'

    if (!vendorId) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 })
    }

    const [rows] = await db.query(sql, [vendorId])

    // Process each product to add signed URLs for images
    const productsWithSignedUrls = await Promise.all(
      rows.map(async (product) => {
        const imageUrl = await getImageUrl(product.product_image);
        return {
          ...product,
          product_image: imageUrl
        };
      })
    );

    return NextResponse.json({ success: true, rows: productsWithSignedUrls })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
