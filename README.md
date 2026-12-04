# Amonthep Camping

เว็บไซต์เดโมสำหรับ **บจก.อมรเทพ แคมป์ปิ้ง / Amonthep Camping Co Ltd** สร้างด้วย Next.js, Tailwind CSS และ static export สำหรับนำขึ้น Cloudflare Pages

## Included

- One Page storefront สำหรับอุปกรณ์แคมป์ปิ้ง
- แคตตาล็อกสินค้าจริง 60 รายการ พร้อมภาพที่ดาวน์โหลดไว้ใน `public/products`
- ข้อมูลสินค้าอ้างอิงจาก Central Online และใช้ราคาเดโม ฿300–฿1,500 โดยไม่แสดงชื่อแบรนด์
- Filter ตามหมวดสินค้า, ค้นหา และ dialog รายละเอียดสินค้าที่เลื่อนได้
- ปุ่มโทรและอีเมลสำหรับสอบถามร้าน ไม่มีตะกร้าหรือระบบชำระเงิน
- SEO metadata, sitemap และ robots พร้อมตั้งค่า `NEXT_PUBLIC_SITE_URL`
- Static export ใน `out` และ `wrangler.toml` สำหรับ Cloudflare

## Run locally

```bash
npm install
npm run dev
```

เปิด `http://127.0.0.1:3000`

## Build and deploy

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build
npx wrangler deploy
```

ตั้งค่าโดเมนจริงใน `NEXT_PUBLIC_SITE_URL` ก่อน deploy เพื่อให้ sitemap และ Open Graph ใช้ URL ที่ถูกต้อง

## Catalogue refresh

```bash
npm run catalogue
```

คำสั่งนี้จะอ่านหมวดสินค้าจาก Central Online ดาวน์โหลดรูปใหม่เข้า `public/products` และสร้าง `lib/products.ts` ใหม่ โดยล้างชื่อแบรนด์และกำหนดราคาเดโมในช่วง ฿300–฿1,500

## Company

- **ชื่อบริษัท:** บจก.อมรเทพ แคมป์ปิ้ง
- **ชื่อภาษาอังกฤษ:** Amonthep Camping Co Ltd
- **ผู้ประกอบการ:** นายอมรเทพ เอมโอฐ
- **เลขทะเบียนนิติบุคคล:** 0815569003081
- **โทรศัพท์:** 0620921917
- **อีเมล:** Amonthepcamping@hotmail.com
- **ที่อยู่:** 61/4 หมู่ 8 ตำบลคลองพน อำเภอคลองท่อม จังหวัดกระบี่

ข้อมูลสินค้า ราคา และภาพบนเว็บนี้เป็นข้อมูลสำหรับนำเสนอเดโม ควรตรวจสอบกับร้านและเจ้าของสิทธิ์ก่อนใช้งานจริง

