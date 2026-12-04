'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoryLabels, products, type Product, type ProductCategory } from '@/lib/products';
import { company } from '@/lib/site';

type FilterKey = 'all' | ProductCategory;

const filterOrder: FilterKey[] = ['all', 'tent', 'chair', 'gear', 'sleep', 'accessory', 'table'];
const featuredIds = ['MKP1093078482', 'MKP1093026926', 'MKP1035466', 'MKP0326852'];
const formatPrice = (value: number) => new Intl.NumberFormat('th-TH').format(value);
const labelFor = (key: FilterKey) => key === 'all' ? 'ทั้งหมด' : categoryLabels[key];

function Icon({ name }: { name: 'arrow' | 'close' | 'search' | 'phone' }) {
  if (name === 'close') {
    return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg>;
  }
  if (name === 'search') {
    return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>;
  }
  if (name === 'phone') {
    return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7.3 3.8 10 3l2 4.2-2.2 1.5a15 15 0 0 0 5.5 5.5l1.5-2.2 4.2 2-.8 2.7c-.4 1.3-1.7 2.1-3 1.8-7.2-1.4-12.8-7-14.2-14.2-.3-1.3.5-2.6 1.8-3Z" /></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>;
}

function ProductCard({ product, onOpen, featured = false }: { product: Product; onOpen: (product: Product) => void; featured?: boolean }) {
  return (
    <article className={'product-card' + (featured ? ' product-card-featured' : '')}>
      <button className="product-card-button" type="button" onClick={() => onOpen(product)} aria-label={'ดูรายละเอียด ' + product.name}>
        <span className="product-image-wrap">
          <img src={product.image} alt={product.name} loading={featured ? 'eager' : undefined} fetchPriority={featured ? 'high' : undefined} />
          <span className="product-card-category">{product.categoryLabel}</span>
          <span className="product-card-open">ดูรายละเอียด <Icon name="arrow" /></span>
        </span>
        <span className="product-card-body">
          <span className="product-card-brand">{product.brand || 'Amonthep Camping'}</span>
          <span className="product-card-title">{product.name}</span>
          <span className="product-card-foot">
            <span className="product-card-price">฿{formatPrice(product.price)}</span>
            {product.listPrice > product.price ? <del>฿{formatPrice(product.listPrice)}</del> : null}
          </span>
        </span>
      </button>
    </article>
  );
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  const mailHref = 'mailto:' + company.email + '?subject=' + encodeURIComponent('สอบถาม ' + product.name);

  return (
    <div className="dialog-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า"><Icon name="close" /></button>
        <div className="dialog-grid">
          <div className="dialog-media">
            <img src={product.image} alt={product.name} />
          </div>
          <div className="dialog-copy">
            <p className="dialog-category">{product.categoryLabel}</p>
            <h2 id="product-dialog-title">{product.name}</h2>
            {product.englishName ? <p className="dialog-english">{product.englishName}</p> : null}
            <p className="dialog-brand">{product.brand}</p>
            <dl className="detail-list">
              <div><dt>ราคา</dt><dd>฿{formatPrice(product.price)}</dd></div>
              {product.listPrice > product.price ? <div><dt>ราคาปกติ</dt><dd><del>฿{formatPrice(product.listPrice)}</del></dd></div> : null}
              <div><dt>สี / รายละเอียด</dt><dd>{product.color || 'ดูรายละเอียดกับร้าน'}</dd></div>
              <div><dt>หมวดสินค้า</dt><dd>{product.categoryLabel}</dd></div>
            </dl>
            <p className="dialog-note">ข้อมูลและราคานี้ใช้สำหรับเว็บไซต์เดโม อาจเปลี่ยนตามร้านต้นทางและช่วงเวลา</p>
            <div className="dialog-actions">
              <a className="button button-primary" href={mailHref}>สอบถามชิ้นนี้</a>
              <a className="button button-secondary" href={'tel:' + company.phone}><Icon name="phone" /> โทรหาร้าน</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AmonthepCamping() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const heroProduct = products.find((product) => product.category === 'tent') || products[0];
  const featuredProducts = featuredIds.map((id) => products.find((product) => product.id === id)).filter(Boolean) as Product[];
  const normalized = searchTerm.trim().toLowerCase();

  const visibleProducts = useMemo(() => products.filter((product) => {
    const categoryMatches = activeFilter === 'all' || product.category === activeFilter;
    const textMatches = !normalized || [product.name, product.englishName, product.brand, product.color, product.categoryLabel].join(' ').toLowerCase().includes(normalized);
    return categoryMatches && textMatches;
  }), [activeFilter, normalized]);

  const countFor = (key: FilterKey) => key === 'all' ? products.length : products.filter((product) => product.category === key).length;

  return (
    <main className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="#top" aria-label="อมรเทพ แคมป์ปิ้ง กลับด้านบน">
            <span className="wordmark-main">AMONTHEP</span>
            <span className="wordmark-sub">CAMPING EQUIPMENT / KRABI</span>
          </a>
          <nav className="main-nav" aria-label="เมนูหลัก">
            <a href="#catalogue">แคตตาล็อก</a>
            <a href="#field-notes">เลือกของให้ตรงทริป</a>
            <a href="#contact">ติดต่อร้าน</a>
          </nav>
          <a className="header-action" href={'tel:' + company.phone}>โทรหาร้าน</a>
        </div>
      </header>

      <section className="hero-section" id="top">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>พร้อมออกเดินทาง</h1>
            <p className="hero-lead">เลือกเต็นท์และอุปกรณ์สนามให้ตรงกับทริปของคุณ</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#catalogue">ดูแคตตาล็อก <Icon name="arrow" /></a>
              <a className="hero-phone" href={'tel:' + company.phone}><Icon name="phone" /> {company.phone}</a>
            </div>
            <div className="hero-facts" aria-label="ข้อมูลแคตตาล็อก">
              <span><strong>{products.length}</strong> รายการสินค้า</span>
              <span><strong>{filterOrder.length - 1}</strong> หมวดสนาม</span>
              <span><strong>กระบี่</strong> จุดติดต่อร้าน</span>
            </div>
          </div>
          <figure className="hero-media">
            <img src={heroProduct.image} alt={heroProduct.name} fetchPriority="high" loading="eager" />
            <figcaption><span>{heroProduct.categoryLabel}</span><span>{heroProduct.brand}</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="category-section" aria-labelledby="category-title">
        <div className="container category-layout">
          <div className="category-intro">
            <h2 id="category-title">เลือกตามสนาม</h2>
            <p>ตั้งแคมป์หนึ่งคืนหรือจัดมุมพักกลางแจ้ง เริ่มจากของที่ต้องใช้จริง</p>
          </div>
          <div className="category-index">
            {filterOrder.slice(1, 6).map((key, index) => (
              <button className={'category-item' + (activeFilter === key ? ' is-active' : '')} key={key} type="button" onClick={() => { setActiveFilter(key); document.querySelector('#catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}>
                <span className="category-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="category-name">{labelFor(key)}</span>
                <span className="category-count">{countFor(key)} รายการ</span>
                <Icon name="arrow" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="featured-section" aria-labelledby="featured-title">
        <div className="container">
          <div className="section-heading">
            <div><h2 id="featured-title">ชิ้นที่หยิบง่าย</h2></div>
            <p>โต๊ะ เก้าอี้ รถเข็น และเต็นท์ สำหรับเริ่มจัดพื้นที่ของตัวเอง</p>
          </div>
          <div className="featured-grid">
            {featuredProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} featured />)}
          </div>
        </div>
      </section>

      <section className="field-notes-section" id="field-notes" aria-labelledby="field-notes-title">
        <div className="container">
          <div className="field-notes-head">
            <h2 id="field-notes-title">จัดของให้ตรงทริป</h2>
            <p>แบ่งดูเป็นจังหวะของสนาม แล้วค่อยเลือกชิ้นที่เข้ากับวิธีเดินทางของคุณ</p>
          </div>
          <div className="field-note-list">
            <button type="button" onClick={() => { setActiveFilter('tent'); document.querySelector('#catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}><strong>01</strong><span><b>กางเต็นท์</b><small>ผ้าใบ</small></span><Icon name="arrow" /></button>
            <button type="button" onClick={() => { setActiveFilter('gear'); document.querySelector('#catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}><strong>02</strong><span><b>เตรียมสนาม</b><small>ของใช้สนาม</small></span><Icon name="arrow" /></button>
            <button type="button" onClick={() => { setActiveFilter('chair'); document.querySelector('#catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}><strong>03</strong><span><b>นั่งพัก</b><small>เก้าอี้</small></span><Icon name="arrow" /></button>
            <button type="button" onClick={() => { setActiveFilter('sleep'); document.querySelector('#catalogue')?.scrollIntoView({ behavior: 'smooth' }); }}><strong>04</strong><span><b>ค้างคืน</b><small>ถุงนอน</small></span><Icon name="arrow" /></button>
          </div>
        </div>
      </section>

      <section className="catalogue-section" id="catalogue" aria-labelledby="catalogue-title">
        <div className="container">
          <div className="section-heading catalogue-heading">
            <div><h2 id="catalogue-title">แคตตาล็อกสนาม</h2></div>
            <p>สินค้าจริงพร้อมภาพ ราคา และรายละเอียดเบื้องต้น กดที่การ์ดเพื่อดูข้อมูลเต็ม</p>
          </div>
          <div className="catalogue-tools">
            <div className="filter-list" aria-label="กรองหมวดสินค้า">
              {filterOrder.map((key) => (
                <button className={'filter-button' + (activeFilter === key ? ' is-active' : '')} key={key} type="button" onClick={() => setActiveFilter(key)}>
                  {labelFor(key)} <span>{countFor(key)}</span>
                </button>
              ))}
            </div>
            <label className="search-control">
              <Icon name="search" />
              <span className="visually-hidden">ค้นหาสินค้า</span>
              <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="ค้นหาเต็นท์ โต๊ะ โคมไฟ..." />
            </label>
          </div>
          <p className="catalogue-result">{visibleProducts.length} รายการที่แสดง</p>
          <div className="product-grid">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} />)}
          </div>
          {visibleProducts.length === 0 ? <div className="empty-state">ไม่พบสินค้าที่ค้นหา ลองเปลี่ยนคำหรือเลือกหมวดอื่น</div> : null}
        </div>
      </section>

      <section className="contact-section" id="contact" aria-labelledby="contact-title">
        <div className="container contact-grid">
          <div>
            <h2 id="contact-title">คุยเรื่องสนาม<br />กับอมรเทพ</h2>
            <p>ส่งรายการที่สนใจมาให้ร้านช่วยเช็กขนาด สี และรายละเอียดก่อนตัดสินใจ</p>
            <div className="contact-actions">
              <a className="button button-primary" href={'tel:' + company.phone}>โทรหาร้าน <Icon name="phone" /></a>
              <a className="button button-secondary" href={'mailto:' + company.email}>ส่งอีเมล</a>
            </div>
          </div>
          <address className="contact-card">
            <div><span>ชื่อบริษัท</span><strong>{company.thaiName}</strong><small>{company.englishName}</small></div>
            <div><span>ที่อยู่</span><strong>{company.address}</strong></div>
            <div><span>โทร / อีเมล</span><strong>{company.phone}</strong><small>{company.email}</small></div>
            <div><span>ผู้ประกอบการ</span><strong>{company.owner}</strong><small>เลขทะเบียนนิติบุคคล {company.registration}</small></div>
          </address>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-mast">
            <span className="footer-wordmark">AMONTHEP</span>
            <p>อุปกรณ์แคมป์ปิ้งและของใช้กลางแจ้ง<br />จากคลองท่อม กระบี่</p>
          </div>
          <div className="footer-links">
            <a href="#catalogue">ดูสินค้า</a>
            <a href="#field-notes">เลือกตามทริป</a>
            <a href="#contact">ติดต่อร้าน</a>
          </div>
          <p className="footer-credit">ข้อมูลสินค้าและภาพราคาใช้สำหรับเดโม โดยอ้างอิงรายการจาก Central Online และควรตรวจสอบกับร้านก่อนใช้งานจริง</p>
        </div>
      </footer>

      {selectedProduct ? <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} /> : null}
    </main>
  );
}

