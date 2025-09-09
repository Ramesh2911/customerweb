import { createConnection } from '@/configs/dbConnect';
import { encode } from '@/configs/encryption';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 405, message: 'Method Not Allowed' });
  }

  try {
    const db = await createConnection();
    const data = req.body;

    // Destructure and sanitize fields from the request body
    const {
      prefix,
      first_name,
      last_name,
      password,
      email,
      country_code,
      mobile,
      address,
      zipcode,
      latitude,
      longitude,
      role_id,
      shop_Name,
      shop_Address,
      bank_id,
      account_no
    } = data;

    // Password encryption
    const hashedPassword = encode(password);

    // Insert into hr_user table
    const [result] = await db.execute(
      `INSERT INTO hr_user
        (prefix, first_name, last_name, password, email, country_code, mobile, address, pincode, latitude, longitude, role_id, shop_name, shop_address, bank_id, account_no)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
      [
        prefix,
        first_name,
        last_name,
        hashedPassword,
        email,
        country_code,
        mobile,
        address,
        zipcode,
        latitude,
        longitude,
        role_id,
        shop_Name,
        shop_Address,
        bank_id,
        account_no
      ]
    );

    return res.status(200).json({ status: 200, message: 'Vendor saved successfully', insertId: result.insertId });
  } catch (error) {
    console.error(error);
    
return res.status(500).json({ status: 500, message: 'Internal Server Error', error: error.message });
  }
}
