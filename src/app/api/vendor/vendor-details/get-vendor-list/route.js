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

// export async function POST(request) {
//   let db

//   try {
//     const reqBody = await request.json()

//     const { businessCategoryId } = reqBody

//     //console.log('Request Body:', reqBody)
//     //console.log('businessCategoryId:', reqBody.businessCategoryId)

//     // Validate businessCategoryId
//     if (!businessCategoryId) {
//       return NextResponse.json({ success: false, message: 'Business Category ID is required' }, { status: 400 })
//     }

//     db = await createConnection()
//     const sql = 'SELECT * FROM hr_users WHERE business_type_id = ? AND role_id = 4' // Assuming role_id 4 is for vendors

//     //console.log('from api businessCategoryId:', businessCategoryId)

//     const [rows] = await db.query(sql, [businessCategoryId])

//     if (rows.length === 0) {
//       return NextResponse.json({ success: false, message: 'No vendors found for this category' }, { status: 404 })
//     }

//     //console.log('Vendor List:', rows)

//     return NextResponse.json({ success: true, data: rows })
//   } catch (error) {
//     console.error('Vendor List API Error:', error)

//     return NextResponse.json({ success: false, error: error.message }, { status: 500 })
//   }

//   // Note: Don't close the pool here as it's shared across requests
// }



export async function POST(request) {
  let db;

  try {
    const reqBody = await request.json();
    const { businessCategoryId } = reqBody;

    if (!businessCategoryId) {
      return NextResponse.json(
        { success: false, message: "Business Category ID is required" },
        { status: 400 }
      );
    }

    db = await createConnection();

    const sql =
      "SELECT id, first_name, email, mobile, company_name,latitude,longitude,rating,rating_user,reviews,- shop_banner FROM hr_users WHERE business_type_id = ? AND role_id = 4";

    const [rows] = await db.query(sql, [businessCategoryId]);

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "No vendors found for this category" },
        { status: 404 }
      );
    }

    // Attach signed shop_banner URLs
    const vendors = await Promise.all(
      rows.map(async (vendor) => {
        const bannerUrl = await getImageUrl(vendor.shop_banner);
        return {
          ...vendor,
          shop_banner: bannerUrl, // add new field
        };
      })
    );

    return NextResponse.json({ success: true, data: vendors });
  } catch (error) {
    console.error("Vendor List API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
