import React, { useEffect, useMemo, useRef, useState } from 'react'
import SiteHeader from './site-header.jsx'
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight, FlaskConical, Heart, Leaf, Mail, MapPin, MessageCircle, Minus, PackageOpen, Plus, Share2, ShoppingBag, Smartphone, Sparkles, Star, Volume2, X, ZoomIn } from 'lucide-react'
import emailjs from '@emailjs/browser'
import { currentUser } from './lib/supabase'
import { addItemToCart } from './lib/cart'
import { useLanguage } from './language.jsx'

const sellerZalo = import.meta.env.VITE_SELLER_ZALO_URL || 'https://zalo.me/'
const sellerFacebook = import.meta.env.VITE_SELLER_FACEBOOK_URL || 'https://www.facebook.com/profile.php?id=61594371934146'
const emailServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
const emailTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const emailPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
const ALLURA_DEFAULT_PRICE = 549000
const ALLURA_VARIANTS = [
  { id: 'allura-bloom', name: 'Allura Bloom', price: 549000, compare_at_price: 649000, sku: 'ALLURA-BLOOM', imageIndex: 0 },
  { id: 'allura-glow', name: 'Allura Glow', price: 549000, compare_at_price: 649000, sku: 'ALLURA-GLOW', imageIndex: 1 },
]
const ALLURA_IMAGES = [
  { id: 'allura-bloom-image', image_url: '/assets/allura-bloom.png', alt_text: 'Allura Bloom lamp' },
  { id: 'allura-glow-image', image_url: '/assets/allura-glow.png', alt_text: 'Allura Glow lamp' },
]
let activeAlluraVariantMenu = null
const ALLURA_FALLBACK_CATALOG = { product: { id: 'allura-lotus', name: 'Đèn hoa sen đa giác quan ALLURA' }, variants: [{ id: 'allura-standard', name: 'Phiên bản tiêu chuẩn', price: ALLURA_DEFAULT_PRICE }], images: [{ id: 'fallback-1', image_url: '/assets/allura-hero.png', alt_text: 'Đèn hoa sen ALLURA' }, { id: 'fallback-2', image_url: '/assets/allura-hero.png', alt_text: 'Đèn ALLURA trong không gian sống' }, { id: 'fallback-3', image_url: '/assets/allura-hero.png', alt_text: 'Chi tiết đèn hoa sen ALLURA' }], features: [], specs: [] }

const englishProductText = value => {
  if (!value) return value
  const text = String(value).trim().toLowerCase()
  if (text.includes('đèn hoa sen') || text.includes('đèn đa giác quan')) return 'Multisensory Lotus Lamp ALLURA'
  if (text.includes('phiên bản')) return 'Standard edition'
  if (text.includes('xơ mướp')) return 'Natural loofah'
  if (text.includes('nfc')) return 'Personalized NFC'
  if (text.includes('chế tác thủ công')) return 'Handcrafted'
  if (text.includes('đèn ngủ thông minh')) return 'Smart Lamp Allura'
  if (text.includes('đèn ngủ thủ công')) return 'A handcrafted lamp made from solid wood and translucent glass. An NFC touch brings your private message, gentle soundscape and shared memories to life.'
  if (text.includes('một món quà được thắp sáng')) return 'A thoughtful gift, lit with feeling.'
  if (text === 'đèn đơn') return 'Single lamp'
  if (text.includes('đèn + hộp quà cao cấp')) return 'Lamp + premium gift box'
  if (text.includes('đèn + hộp quà')) return 'Lamp + gift box'
  if (text.includes('chế tác thủ công')) return 'Handcrafted'
  if (text.includes('nfc độc quyền')) return 'Exclusive NFC'
  if (text.includes('phiên bản')) return 'Version'
  return value
}

function EnglishProductView({ catalog, imageIndex, setImageIndex, variant, setVariantId, price, money, favorite, setFavorite, quantity, setQuantity, adding, addToCart, onNavigate, openContact, message }) {
  return <EnglishAlluraProductView catalog={catalog} imageIndex={imageIndex} setImageIndex={setImageIndex} variant={variant} setVariantId={setVariantId} price={price} money={money} favorite={favorite} setFavorite={setFavorite} quantity={quantity} setQuantity={setQuantity} adding={adding} addToCart={addToCart} onNavigate={onNavigate} openContact={openContact} message={message} />
  const product = catalog.product
  return <div className="product-page"><SiteHeader onNavigate={onNavigate} active="product" showCart /><main><div className="product-breadcrumb container"><button onClick={() => onNavigate('/')}>About us</button><ChevronRight size={14}/><span>Lamp collection</span><ChevronRight size={14}/><b>{product.name}</b><span className="craft-badge"><i/> Limited handcrafted edition</span></div><section className="product-main container"><div className="product-gallery"><div className="product-stage"><img src={catalog.images[imageIndex]?.image_url} alt={catalog.images[imageIndex]?.alt_text || product.name}/><div className="product-badges"><span><Sparkles size={14}/> Handcrafted</span><span className="gold-badge">Exclusive NFC</span></div><button className="zoom-button" title="View larger image"><ZoomIn size={17}/></button></div><div className="product-thumbs">{catalog.images.map((item, index) => <button key={item.id} className={index === imageIndex ? 'selected' : ''} onClick={() => setImageIndex(index)}><img src={item.image_url} alt={item.alt_text}/></button>)}</div><div className="product-benefits">{catalog.features.slice(0, 3).map(feature => <div key={feature.id}><Sparkles size={21}/><span><b>{feature.title}</b><small>{feature.description}</small></span></div>)}</div></div><div className="product-buy-card"><div className="product-eyebrow">{product.eyebrow}<span><i/> Ready to advise</span></div><div className="product-title-row"><h1>{product.name}</h1><button className={favorite ? 'favorite active' : 'favorite'} onClick={() => setFavorite(!favorite)}><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></button></div><div className="product-rating"><span>{[1,2,3,4,5].map(star => <Star key={star} size={16} fill="currentColor"/> )}</span><b>{product.rating?.toFixed?.(1) || product.rating}</b><a href="#reviews">• {product.review_count} reviews</a></div><div className="product-price"><strong>{money(price)}</strong>{variant?.compare_at_price > price && <><del>{money(variant.compare_at_price)}</del><em>Save {money(variant.compare_at_price - price)}</em></>}</div><p className="product-description">{product.description}</p><div className="option-group"><label>Version <b>{variant?.name}</b></label><div className="option-grid">{catalog.variants.map(item => <button key={item.id} className={variant?.id === item.id ? 'selected' : ''} onClick={() => setVariantId(item.id)}>{item.name}<small>{money(item.price)}</small></button>)}</div></div><div className="buy-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15}/></button></div><button className="primary add-cart" onClick={addToCart} disabled={adding}><ShoppingBag size={17}/> {adding ? 'Adding…' : 'Add to cart'}</button></div><button className="buy-now" onClick={() => openContact('form')}>Ask & buy <ArrowRight size={17}/></button><div className="product-contact-options"><button onClick={() => openContact('zalo')}><MessageCircle size={17}/> Zalo</button><button onClick={() => openContact('facebook')}><Share2 size={17}/> Facebook</button><button onClick={() => openContact('form')}><Mail size={17}/> Contact form</button></div>{message && <div className="cart-message">✓ {message}</div>}<div className="delivery-notes"><span>✓ Direct consultation</span><span>✓ No payment in app</span><span>✓ Seller confirms the order</span></div></div></section><section className="product-story container"><div><div className="eyebrow">MORE THAN A LAMP</div><h2>A thoughtful gift, lit<br/><em>with feeling.</em></h2></div><p>{product.short_description}</p></section><section className="product-details container"><div className="detail-card"><h2>What makes Allura different?</h2><div className="feature-list">{catalog.features.map(feature => <div key={feature.id}><span><Sparkles size={17}/></span><div><b>{feature.title}</b><p>{feature.description}</p></div></div>)}</div></div><div className="spec-card"><h2>Product specifications</h2>{catalog.specs.map(spec => <div key={spec.id}><span>{spec.label}</span><b>{spec.value}</b></div>)}</div></section><section id="reviews" className="product-review container"><div className="eyebrow">MOMENTS LIT WITH FEELING</div><h2>A gift that makes you<br/><em>feel truly heard.</em></h2><p>Product experiences and reviews will be updated from real order data.</p></section></main></div>
}

function EnglishAlluraProductView({ catalog, imageIndex, setImageIndex, variant, setVariantId, price, money, favorite, setFavorite, quantity, setQuantity, adding, addToCart, onNavigate, openContact, message }) {
  useEffect(() => {
    const title = document.querySelector('.allura-buy-card .product-title-row h1')
    if (title && variant?.name) title.textContent = variant.name
  }, [variant?.name])
  useEffect(() => {
    const actions = document.querySelector('.allura-buy-card .buy-actions')
    const card = actions?.parentElement
    if (!actions || !card || card.querySelector('.english-buy-now')) return undefined
    const button = document.createElement('button')
    button.className = 'buy-now english-buy-now'
    button.textContent = 'Ask & buy  →'
    button.addEventListener('click', () => openContact('form'))
    actions.insertAdjacentElement('afterend', button)
    return () => button.remove()
  }, [openContact])
  activeAlluraVariantMenu = { variant, variants: catalog.variants, setVariantId, setImageIndex }
  useEffect(() => { if (variant?.imageIndex !== undefined && imageIndex !== variant.imageIndex) setImageIndex(variant.imageIndex) }, [variant?.id])
  const [stone, setStone] = useState('Natural diffuser stone')
  const [scent, setScent] = useState('Warm cinnamon')
  const images = catalog.images?.length ? catalog.images : [{ id: 'fallback', image_url: '/assets/allura-hero.png', alt_text: 'ALLURA multisensory lotus lamp' }]
  const specs = [['Product name', 'Multisensory Lotus Lamp ALLURA'], ['Material', 'Natural loofah petals, solid wood base'], ['Lighting system', 'Warm LED light'], ['Power', '5V (6–9W)'], ['Diffuser', 'Natural stone for essential oils'], ['Integrated technology', 'NFC personalized content'], ['How it works', 'Turn on the lamp, add essential oil to the diffuser stone and tap a phone on the NFC area.']]
  const faqs = [['What material does ALLURA use?', 'The lotus petals are shaped from natural loofah fibres and paired with a solid wood base and handcrafted finishing.'], ['How do I use the fragrance diffuser?', 'Add a moderate amount of essential oil to the diffuser stone, place it in the marked position and turn on the lamp.'], ['How does NFC work?', 'Tap an NFC-enabled phone on the marked area of the lamp to open a private message, voice note or personalized content.'], ['Can I update the message after purchase?', 'Yes. The gift creator can update personalized content through the ALLURA website.']]
  return <div className="product-page allura-product-page"><SiteHeader onNavigate={onNavigate} active="product" showCart /><main>
    <div className="product-breadcrumb container"><button onClick={() => onNavigate('/')}>Home</button><ChevronRight size={14}/><span>ALLURA collection</span><ChevronRight size={14}/><b>Multisensory lotus lamp</b></div>
    <section className="allura-product-hero container"><div className="allura-product-gallery"><div className="product-stage"><img src={images[imageIndex % images.length].image_url} alt={images[imageIndex % images.length].alt_text || 'ALLURA multisensory lotus lamp'}/><div className="product-badges"><span><Leaf size={14}/> Natural loofah</span><span className="gold-badge">Personalized NFC</span></div><button className="zoom-button" title="View larger image"><ZoomIn size={17}/></button></div><div className="product-thumbs">{images.map((item, index) => <button key={item.id || index} className={index === imageIndex % images.length ? 'selected' : ''} onClick={() => setImageIndex(index)}><img src={item.image_url} alt={item.alt_text || ''}/></button>)}</div><div className="allura-gallery-note"><span><Sparkles size={17}/> Warm LED light</span><span><FlaskConical size={17}/> Essential oil fragrance</span><span><Smartphone size={17}/> NFC touch to open</span></div></div>
      <div className="product-buy-card allura-buy-card"><div className="product-eyebrow">ALLURA · A LIVING MEMORY<span><i/> Ready to advise</span></div><div className="product-title-row"><h1>Multisensory lotus lamp<br/><em>made by ALLURA.</em></h1><button className={favorite ? 'favorite active' : 'favorite'} onClick={() => setFavorite(!favorite)} aria-label="Add to favourites"><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></button></div><p className="product-description">A lotus-inspired lamp made from natural loofah, warm LED light, gentle fragrance and personalized NFC technology.</p><div className="product-price"><strong>{money(price || ALLURA_DEFAULT_PRICE)}</strong><span>Reference price</span></div><div className="allura-options"><AlluraSelect label="Diffuser stone" value={stone} options={['Natural diffuser stone', 'Minimal white stone', 'Earth-tone stone']} onChange={setStone}/><AlluraSelect label="Essential oil" value={scent} options={['Warm cinnamon', 'Herbal notes', 'Choose from the collection']} onChange={setScent}/></div><div className="buy-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15}/></button></div><button className="primary add-cart" onClick={addToCart} disabled={adding}><ShoppingBag size={17}/> {adding ? 'Adding…' : 'Add to cart'}</button></div>{message && <div className="cart-message">✓ {message}</div>}<div className="delivery-notes"><span>✓ Direct consultation</span><span>✓ No payment in app</span><span>✓ Seller confirms the order</span></div></div></section>
    <section className="allura-overview container"><div><div className="eyebrow">THE ALLURA EXPERIENCE</div><h2>Light shaped like<br/><em>a lotus in bloom.</em></h2></div><div><p>ALLURA is more than a decorative lamp. Natural loofah petals, warm light, gentle fragrance and a private message come together in a multisensory experience made to calm, connect and keep memories close.</p><div className="allura-overview-points"><span><Leaf size={16}/> Natural material</span><span><Volume2 size={16}/> Multisensory</span><span><Smartphone size={16}/> Emotional connection</span></div></div></section>
    <section className="allura-box-section"><div className="container"><div className="eyebrow"><PackageOpen size={15}/> THE COMPLETE EXPERIENCE</div><h2>Everything you need<br/><em>inside one meaningful gift.</em></h2><div className="allura-box-grid">{[['01', 'ALLURA lotus lamp', 'Warm LED light, NFC technology and a handcrafted lamp base.'], ['02', 'Diffuser stone', 'A natural stone for adding your favourite essential oil.'], ['03', 'Essential oil', 'A warm scent to begin the multisensory experience.'], ['04', 'Accessories and guide', 'Power accessories and a simple guide to get started.']].map(([number, title, body]) => <article className="allura-box-card" key={number}><b>{number}</b><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
    <section className="allura-personalize container"><div className="allura-personalize-copy"><div className="eyebrow"><Smartphone size={15}/> GIFT WITH A MESSAGE</div><h2>Personalize a gift<br/><em>that reaches the heart.</em></h2><p>The gift creator writes a message on the website. The recipient simply taps a phone on the NFC area of the lamp to open content prepared just for them.</p><div className="allura-steps"><span><b>01</b><strong>Your message</strong><small>Send a wish, a thank-you or the words left unsaid.</small></span><span><b>02</b><strong>Your voice</strong><small>Record a short voice message in a voice that is yours.</small></span><span><b>03</b><strong>One touch</strong><small>Tap the lamp and open the memory made for you.</small></span></div></div><div className="allura-nfc-card"><div className="allura-nfc-orbit"><Smartphone size={30}/></div><span>NFC READY</span><b>One touch<br/><em>opens a story.</em></b></div></section>
    <section className="allura-specs-section"><div className="container"><details className="allura-specs" open><summary><span><div className="eyebrow">PRODUCT SPECIFICATIONS</div><h2>Product specifications</h2></span><ChevronDown size={20}/></summary><div className="allura-spec-table">{specs.map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div></details></div></section>
    <section className="allura-faq container"><div className="eyebrow">FAQ · ALLURA</div><h2>Questions you<br/><em>may have.</em></h2><div className="allura-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={17}/></summary><p>{answer}</p></details>)}</div></section>
  </main></div>
}

function AlluraSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const selectRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsideClick = event => {
      if (!selectRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = event => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const variantMenu = label.toLowerCase().includes('khu') || label.toLowerCase().includes('stone') ? activeAlluraVariantMenu : null
  if (variantMenu) {
    label = 'Phiên bản'
    options = variantMenu.variants.map(item => item.name)
    value = variantMenu.variant?.name || options[0]
    onChange = selected => variantMenu.setVariantId(variantMenu.variants.find(item => item.name === selected)?.id)
    return <div className="allura-select allura-variant-select"><span className="allura-select-label">Phiên bản</span><div className="allura-variant-buttons">{variantMenu.variants.map(item => <button type="button" key={item.id} className={variantMenu.variant?.id === item.id ? 'selected' : ''} onClick={() => { variantMenu.setVariantId(item.id); variantMenu.setImageIndex(item.imageIndex) }}><span>{item.name}</span><small>{item.price.toLocaleString('vi-VN')}₫</small></button>)}</div></div>
  }
  return <div ref={selectRef} className={`allura-select ${open ? 'is-open' : ''}`}><span className="allura-select-label">{label}</span><button type="button" className="allura-select-trigger" onClick={() => setOpen(value => !value)} aria-expanded={open}>{value}<ChevronDown size={16}/></button>{open && <div className="allura-select-menu">{options.map(option => <button type="button" key={option} className={option === value ? 'selected' : ''} onClick={() => { onChange(option); setOpen(false) }}>{option}</button>)}</div>}</div>
}

function AlluraProductView({ catalog, imageIndex, setImageIndex, variant, setVariantId, price, money, favorite, setFavorite, quantity, setQuantity, adding, addToCart, onNavigate, openContact, message }) {
  useEffect(() => {
    const title = document.querySelector('.allura-buy-card .product-title-row h1')
    if (title && variant?.name) title.textContent = variant.name
  }, [variant?.name])
  activeAlluraVariantMenu = { variant, variants: catalog.variants, setVariantId, setImageIndex }
  useEffect(() => { if (variant?.imageIndex !== undefined && imageIndex !== variant.imageIndex) setImageIndex(variant.imageIndex) }, [variant?.id])
  const [stone, setStone] = useState('Đá khuếch tán tự nhiên')
  const [scent, setScent] = useState('Quế ấm')
  const images = catalog.images?.length ? catalog.images : [{ id: 'fallback', image_url: '/assets/allura-hero.png', alt_text: 'Đèn hoa sen ALLURA' }]
  const specs = [['Tên sản phẩm', 'Đèn hoa sen đa giác quan ALLURA'], ['Chất liệu', 'Xơ mướp tự nhiên, đế đèn gỗ thông'], ['Kích thước', '[Có thể chỉnh sửa]'], ['Trọng lượng', '[Có thể chỉnh sửa]'], ['Hệ thống chiếu sáng', 'Đèn LED'], ['Công suất', '5V (6–9W)'], ['Khuếch tán hương', 'Đá khuếch tán tinh dầu thụ động'], ['Công nghệ tích hợp', 'NFC kết nối nội dung số'], ['Hướng dẫn sử dụng', 'Bật đèn, nhỏ tinh dầu lên đá và chạm điện thoại vào vị trí NFC để truy cập nội dung']]
  const faqs = [['ALLURA sử dụng chất liệu gì?', 'Cánh sen được tạo hình từ xơ mướp tự nhiên, kết hợp đế đèn gỗ và các chi tiết hoàn thiện thủ công.'], ['Làm thế nào để sử dụng tinh dầu?', 'Nhỏ một lượng vừa đủ tinh dầu lên đá khuếch tán, đặt đá vào vị trí được hướng dẫn rồi bật đèn.'], ['NFC hoạt động như thế nào?', 'Chạm điện thoại có NFC vào vị trí NFC trên đèn để mở lời nhắn, giọng nói hoặc nội dung đã được cá nhân hóa.'], ['Có thể thay đổi lời nhắn sau khi mua không?', 'Có. Người tặng có thể cập nhật nội dung cá nhân hóa thông qua website Allura.']]
  return <div className="product-page allura-product-page"><SiteHeader onNavigate={onNavigate} active="product" showCart /><main>
    <div className="product-breadcrumb container"><button onClick={() => onNavigate('/')}>Trang chủ</button><ChevronRight size={14}/><span>Bộ sưu tập ALLURA</span><ChevronRight size={14}/><b>Đèn hoa sen đa giác quan</b></div>
    <section className="allura-product-hero container"><div className="allura-product-gallery"><div className="product-stage"><img src={images[imageIndex % images.length].image_url} alt={images[imageIndex % images.length].alt_text || 'Đèn hoa sen ALLURA'}/><div className="product-badges"><span><Leaf size={14}/> Xơ mướp tự nhiên</span><span className="gold-badge">NFC cá nhân hóa</span></div><button className="zoom-button" title="Xem ảnh lớn"><ZoomIn size={17}/></button></div><div className="product-thumbs">{images.map((item, index) => <button key={item.id || index} className={index === imageIndex % images.length ? 'selected' : ''} onClick={() => setImageIndex(index)}><img src={item.image_url} alt={item.alt_text || ''}/></button>)}</div><div className="allura-gallery-note"><span><Sparkles size={17}/> Ánh sáng LED dịu</span><span><FlaskConical size={17}/> Hương thơm tinh dầu</span><span><Smartphone size={17}/> Chạm NFC mở kỷ niệm</span></div></div>
      <div className="product-buy-card allura-buy-card"><div className="product-eyebrow">ALLURA · A LIVING MEMORY<span><i/> Sẵn sàng tư vấn</span></div><div className="product-title-row"><h1>Đèn hoa sen<br/><em>đa giác quan ALLURA.</em></h1><button className={favorite ? 'favorite active' : 'favorite'} onClick={() => setFavorite(!favorite)} aria-label="Yêu thích"><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></button></div><p className="product-description">Đèn trang trí lấy cảm hứng từ hoa sen, được tạo hình từ xơ mướp tự nhiên, kết hợp ánh sáng LED, hương thơm tinh dầu và công nghệ NFC.</p><div className="product-price"><strong>{money(price || ALLURA_DEFAULT_PRICE)}</strong><span>Giá tham khảo</span></div><div className="allura-options"><AlluraSelect label="Đá khuếch tán" value={stone} options={['Đá khuếch tán tự nhiên', 'Đá trắng tối giản', 'Đá màu đất']} onChange={setStone}/><AlluraSelect label="Tinh dầu" value={scent} options={['Quế ấm', 'Hương thảo', 'Mùi hương theo danh mục']} onChange={setScent}/></div><div className="buy-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15}/></button></div><button className="primary add-cart" onClick={addToCart} disabled={adding}><ShoppingBag size={17}/> {adding ? 'Đang thêm…' : 'Thêm vào giỏ hàng'}</button></div><button className="buy-now" onClick={addToCart} disabled={adding}>Tư vấn & mua hàng <ArrowRight size={17}/></button>{message && <div className="cart-message">✓ {message}</div>}<div className="delivery-notes"><span>✓ Tư vấn trực tiếp</span><span>✓ Không thanh toán trên app</span><span>✓ Seller xác nhận đơn</span></div></div></section>
    <section className="allura-overview container"><div><div className="eyebrow">THE ALLURA EXPERIENCE</div><h2>Ánh sáng mang hình hài<br/><em>của một đóa sen.</em></h2></div><div><p>Allura không chỉ làm đẹp không gian sống. Mỗi cánh sen từ xơ mướp tự nhiên, ánh đèn ấm, hương thơm dịu và lời nhắn riêng tạo nên một trải nghiệm thư giãn, kết nối và lưu giữ những điều yêu thương.</p><div className="allura-overview-points"><span><Leaf size={16}/> Chất liệu tự nhiên</span><span><Volume2 size={16}/> Đa giác quan</span><span><Smartphone size={16}/> Kết nối cảm xúc</span></div></div></section>
    <section className="allura-box-section"><div className="container"><div className="eyebrow"><PackageOpen size={15}/> TRỌN VẸN TRẢI NGHIỆM</div><h2>Trọn vẹn trải nghiệm<br/><em>trong một hộp quà.</em></h2><div className="allura-box-grid">{[['01', 'Đèn hoa sen ALLURA', 'Tích hợp LED, NFC và đế đèn hoàn thiện thủ công.'], ['02', 'Đá khuếch tán', 'Đá tự nhiên để nhỏ tinh dầu và lan tỏa hương thơm dịu nhẹ.'], ['03', 'Tinh dầu đi kèm', 'Hương quế ấm và các mùi hương khác theo danh mục sản phẩm.'], ['04', 'Phụ kiện và hướng dẫn', 'Phụ kiện cấp nguồn và hướng dẫn sử dụng để bắt đầu ngay.']].map(([number, title, text]) => <article className="allura-box-card" key={number}><b>{number}</b><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
    <section className="allura-personalize container"><div className="allura-personalize-copy"><div className="eyebrow"><Smartphone size={15}/> GIFT WITH A MESSAGE</div><h2>Cá nhân hóa món quà<br/><em>chạm đến cảm xúc.</em></h2><p>Người tặng tạo lời nhắn trên website. Người nhận chỉ cần chạm điện thoại vào vị trí NFC trên đèn để mở nội dung đã được chuẩn bị riêng.</p><div className="allura-steps"><span><b>01</b><strong>Lời nhắn</strong><small>Gửi lời chúc, lời cảm ơn hoặc điều yêu thương.</small></span><span><b>02</b><strong>Giọng nói</strong><small>Ghi lại một lời nhắn bằng âm thanh của riêng bạn.</small></span><span><b>03</b><strong>Chạm để mở</strong><small>Chạm điện thoại vào NFC và mở kỷ niệm.</small></span></div></div><div className="allura-nfc-card"><div className="allura-nfc-orbit"><Smartphone size={30}/></div><span>NFC READY</span><b>Một chạm<br/><em>mở một câu chuyện.</em></b></div></section>
    <section className="allura-specs-section"><div className="container"><details className="allura-specs" open><summary><span><div className="eyebrow">PRODUCT SPECIFICATIONS</div><h2>Thông số sản phẩm</h2></span><ChevronDown size={20}/></summary><div className="allura-spec-table">{specs.map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div></details></div></section>
    <section className="allura-faq container"><div className="eyebrow">FAQ · ALLURA</div><h2>Các câu hỏi<br/><em>thường gặp.</em></h2><div className="allura-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={17}/></summary><p>{answer}</p></details>)}</div></section>
    <section className="allura-purchase container"><div><div className="eyebrow">BRING ALLURA HOME</div><h2>Mang ánh sáng và yêu thương<br/><em>đến không gian của bạn.</em></h2></div><div className="allura-purchase-card"><span>Đèn hoa sen đa giác quan ALLURA</span><strong>{money(price || ALLURA_DEFAULT_PRICE)}</strong><small>Đá khuếch tán · Tinh dầu theo danh mục</small><button className="primary" onClick={addToCart}><ShoppingBag size={17}/> Thêm vào giỏ hàng</button></div></section>
  </main></div>
}

const translateCatalog = catalog => {
  const product = catalog.product || {}
  const variants = catalog.variants?.length ? catalog.variants.map((item, index) => ({ ...item, name: index === 0 ? 'Standard edition' : englishProductText(item.name) || `Edition ${index + 1}` })) : [{ id: 'allura-standard', name: 'Standard edition', price: ALLURA_DEFAULT_PRICE }]
  const features = catalog.features?.length ? catalog.features.map(item => ({ ...item, title: englishProductText(item.title), description: englishProductText(item.description) })) : [
    { id: 'light', title: 'Warm LED light', description: 'Natural loofah petals soften the LED glow and create a calm atmosphere.' },
    { id: 'scent', title: 'Gentle fragrance', description: 'A natural diffuser stone lets your chosen essential oil travel through the space.' },
    { id: 'nfc', title: 'Personalized NFC', description: 'One touch opens a private message, voice note or memory prepared for the recipient.' },
  ]
  const specs = catalog.specs?.length ? catalog.specs.map(item => ({ ...item, label: englishProductText(item.label), value: englishProductText(item.value) })) : [
    { id: 'material', label: 'Material', value: 'Natural loofah petals · solid wood base' },
    { id: 'light', label: 'Lighting', value: 'Warm LED light' },
    { id: 'scent', label: 'Diffuser', value: 'Natural stone for essential oils' },
    { id: 'technology', label: 'Technology', value: 'NFC personalized content' },
  ]
  return {
    ...catalog,
    product: {
      ...product,
      name: 'Multisensory Lotus Lamp ALLURA',
      eyebrow: 'ALLURA · A LIVING MEMORY',
      description: 'A lotus-inspired lamp made from natural loofah, warm LED light, gentle fragrance and personalized NFC technology.',
      short_description: 'ALLURA is more than a decorative lamp. It brings natural material, warm light, fragrance and a private message together in one meaningful gift.',
      rating: product.rating || 5,
      review_count: product.review_count || 0,
    },
    variants,
    images: (catalog.images || []).map(item => ({ ...item, alt_text: 'ALLURA multisensory lotus lamp' })),
    features,
    specs,
  }
}

function AlluraVariantProductView({ catalog, variant, setVariantId, price, money, favorite, setFavorite, quantity, setQuantity, adding, addToCart, onNavigate, message, language }) {
  const english = language === 'en'
  const activeIndex = variant?.imageIndex || 0
  const activeImage = catalog.images?.[activeIndex] || catalog.images?.[0]
  const chooseVariant = item => setVariantId(item.id)
  return <div className="product-page allura-product-page"><SiteHeader onNavigate={onNavigate} active="product" showCart /><main>
    <div className="product-breadcrumb container"><button onClick={() => onNavigate('/')}>{english ? 'Home' : 'Trang chủ'}</button><ChevronRight size={14}/><span>ALLURA collection</span><ChevronRight size={14}/><b>{variant?.name}</b></div>
    <section className="allura-product-hero container"><div className="allura-product-gallery"><div className="product-stage allura-variant-stage"><img src={activeImage?.image_url} alt={activeImage?.alt_text || variant?.name}/><div className="product-badges"><span><Leaf size={14}/> {english ? 'Natural loofah' : 'Xơ mướp tự nhiên'}</span><span className="gold-badge">NFC {english ? 'personalized' : 'cá nhân hóa'}</span></div></div><div className="product-thumbs">{catalog.images.map((item, index) => <button key={item.id} className={index === activeIndex ? 'selected' : ''} onClick={() => chooseVariant(catalog.variants[index])}><img src={item.image_url} alt={item.alt_text}/></button>)}</div><div className="allura-gallery-note"><span><Sparkles size={17}/> {english ? 'Warm LED light' : 'Ánh sáng LED dịu'}</span><span><FlaskConical size={17}/> {english ? 'Essential oil fragrance' : 'Hương thơm tinh dầu'}</span><span><Smartphone size={17}/> {english ? 'NFC touch to open' : 'Chạm NFC mở kỷ niệm'}</span></div></div>
      <div className="product-buy-card allura-buy-card"><div className="product-eyebrow">ALLURA · A LIVING MEMORY<span><i/> {english ? 'Ready to advise' : 'Sẵn sàng tư vấn'}</span></div><div className="product-title-row"><h1>{variant?.name}<br/><em>{english ? 'multisensory lamp.' : 'đèn đa giác quan.'}</em></h1><button className={favorite ? 'favorite active' : 'favorite'} onClick={() => setFavorite(!favorite)} aria-label={english ? 'Add to favourites' : 'Yêu thích'}><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></button></div><p className="product-description">{english ? 'A handcrafted Allura lamp made from natural loofah, warm LED light, gentle fragrance and personalized NFC technology.' : 'Chiếc đèn Allura thủ công từ xơ mướp tự nhiên, ánh sáng LED dịu, hương thơm và công nghệ NFC cá nhân hóa.'}</p><div className="product-price"><strong>{money(price)}</strong><span>{english ? 'Reference price' : 'Giá tham khảo'}</span></div><div className="allura-variant-picker"><div className="variant-picker-heading"><span>{english ? 'Choose your Allura' : 'Chọn phiên bản Allura'}</span><b>{variant?.name}</b></div><div className="variant-picker-grid">{catalog.variants.map(item => <button type="button" key={item.id} className={variant?.id === item.id ? 'selected' : ''} onClick={() => chooseVariant(item)}><img src={catalog.images[item.imageIndex]?.image_url} alt=""/><span>{item.name}</span><small>{money(item.price)}</small></button>)}</div></div><div className="buy-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15}/></button></div><button className="primary add-cart" onClick={addToCart} disabled={adding}><ShoppingBag size={17}/> {adding ? (english ? 'Adding…' : 'Đang thêm…') : (english ? 'Add to cart' : 'Thêm vào giỏ hàng')}</button></div>{message && <div className="cart-message">✓ {message}</div>}<div className="delivery-notes"><span>✓ {english ? 'Direct consultation' : 'Tư vấn trực tiếp'}</span><span>✓ {english ? 'No payment in app' : 'Không thanh toán trên app'}</span><span>✓ {english ? 'Seller confirms the order' : 'Seller xác nhận đơn'}</span></div></div></section>
    <section className="allura-overview container"><div><div className="eyebrow">THE ALLURA EXPERIENCE</div><h2>{english ? <>Light shaped like<br/><em>a lotus in bloom.</em></> : <>Ánh sáng mang hình hài<br/><em>của một đóa sen.</em></>}</h2></div><div><p>{english ? 'Natural material, warm light, fragrance and a private message come together in one meaningful gift.' : 'Chất liệu tự nhiên, ánh sáng ấm, hương thơm và một lời nhắn riêng cùng tạo nên món quà giàu cảm xúc.'}</p></div></section>
  </main></div>
}

export default function ProductDetailPage({ onNavigate }) {
  const { language } = useLanguage()
  const [rawCatalog, setRawCatalog] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [imageIndex, setImageIndex] = useState(0); const [variantId, setVariantId] = useState(null); const [quantity, setQuantity] = useState(1); const [message, setMessage] = useState(''); const [adding, setAdding] = useState(false); const [favorite, setFavorite] = useState(false); const [contactOpen, setContactOpen] = useState(false); const [contactMethod, setContactMethod] = useState('form'); const [inquirySent, setInquirySent] = useState(false); const [inquiryBusy, setInquiryBusy] = useState(false); const [inquiryError, setInquiryError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', note: '' })
  const copy = language === 'en' ? {
    home: 'About us', collection: 'Lamp collection', limited: 'Limited handcrafted edition', handcrafted: 'Handcrafted', nfc: 'Exclusive NFC', zoom: 'View larger image', consult: 'Ready to advise', reviews: 'reviews', option: 'Version', add: 'Add to cart', adding: 'Adding…', buy: 'Ask & buy', details: 'Product details', contact: 'Contact seller', direct: 'Direct consultation', noPayment: 'No payment in app', seller: 'Seller confirms the order', storyEyebrow: 'MORE THAN A LAMP', storyTitle: 'A thoughtful gift<br/>lit with feeling.', different: 'What makes Allura different?', specs: 'Product specifications', moments: 'MOMENTS LIT WITH FEELING', reviewTitle: 'A gift that makes you<br/>feel truly heard.'
  } : {
    home: 'Trang chủ', collection: 'Bộ sưu tập Đèn', limited: 'Chế tác thủ công giới hạn', handcrafted: 'Chế tác thủ công', nfc: 'NFC độc quyền', zoom: 'Xem ảnh lớn', consult: 'Sẵn sàng tư vấn', reviews: 'đánh giá', option: 'Phiên bản', add: 'Thêm vào giỏ hàng', adding: 'Đang thêm…', buy: 'Tư vấn & mua hàng', details: 'Thông số sản phẩm', contact: 'KẾT NỐI VỚI SELLER', direct: 'Tư vấn trực tiếp', noPayment: 'Không thanh toán trên app', seller: 'Seller xác nhận đơn', storyEyebrow: 'KHÔNG CHỈ LÀ MỘT CHIẾC ĐÈN', storyTitle: 'Một món quà được<br/>thắp sáng bằng cảm xúc.', different: 'Điều gì làm Allura khác biệt?', specs: 'Thông số sản phẩm', moments: 'NHỮNG KHOẢNH KHẮC ĐƯỢC THẮP SÁNG', reviewTitle: '“Món quà khiến mình<br/>cảm thấy được lắng nghe.”'
  }

  const catalog = useMemo(() => {
    if (!rawCatalog) return null
    const translated = language === 'en' ? translateCatalog(rawCatalog) : rawCatalog
    return { ...translated, variants: ALLURA_VARIANTS, images: ALLURA_IMAGES }
  }, [rawCatalog, language])
  useEffect(() => { fetch('/api/products/allura-living-glow').then(async response => { const data = await response.json(); if (!response.ok) throw Error(data.message || 'Không thể tải thông tin sản phẩm.'); setRawCatalog(data); setVariantId(data.variants?.[0]?.id || null) }).catch(e => setError(e.message)).finally(() => setLoading(false)) }, [])
  const variant = useMemo(() => catalog?.variants?.find(item => item.id === variantId) || catalog?.variants?.[0], [catalog, variantId]); const image = catalog?.images?.[variant?.imageIndex ?? imageIndex]; const price = variant?.price || ALLURA_DEFAULT_PRICE; const money = value => language === 'en' ? `${new Intl.NumberFormat('en-US').format(value)} ₫` : `${new Intl.NumberFormat('vi-VN').format(value)}₫`
  const changeForm = e => setForm({ ...form, [e.target.name]: e.target.value })
  const openContact = method => { setContactMethod(method); setInquirySent(false); setInquiryError(''); if (method === 'zalo') return window.location.href = sellerZalo; if (method === 'facebook') return window.location.href = sellerFacebook; setContactOpen(true) }
  const submitInquiry = async e => { e.preventDefault(); setInquiryError(''); if (!emailServiceId || !emailTemplateId || !emailPublicKey) return setInquiryError('EmailJS chưa được cấu hình. Hãy thêm đủ 3 biến VITE_EMAILJS_* trong môi trường deploy.'); setInquiryBusy(true); try { await emailjs.send(emailServiceId, emailTemplateId, { product: catalog.product.name, variant: variant?.name || '', quantity: String(quantity), unitPrice: `${price.toLocaleString('vi-VN')}₫`, name: form.name, email: form.email, phone: form.phone, address: form.address, note: form.note || 'Không có' }, { publicKey: emailPublicKey }); setInquirySent(true) } catch (e) { setInquiryError(e?.text || e?.message || 'Không thể gửi thông tin. Vui lòng thử lại.') } finally { setInquiryBusy(false) } }
  async function addToCart() {
    if (!variant) return
    setAdding(true)
    setMessage('')
    try {
      const user = await currentUser()
      await addItemToCart(user, {
        productId: catalog.product.id,
        variantId: variant.id,
        productName: catalog.product.name,
        variantName: variant.name,
        unitPrice: price,
        imageUrl: image?.image_url || null,
      }, quantity)
      setMessage('Đã thêm sản phẩm vào giỏ hàng.')
    } catch (error) {
      setMessage(error?.message || 'Không thể đồng bộ giỏ hàng. Vui lòng thử lại.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <div className="product-state">Đang tải thông tin sản phẩm…</div>
  if (error || !catalog?.product) return <div className="product-state product-error">{error || 'Không tìm thấy sản phẩm.'}</div>
  const product = catalog.product
  if (language === 'en') return <EnglishProductView catalog={catalog} imageIndex={imageIndex} setImageIndex={setImageIndex} variant={variant} setVariantId={setVariantId} price={price} money={money} favorite={favorite} setFavorite={setFavorite} quantity={quantity} setQuantity={setQuantity} adding={adding} addToCart={addToCart} onNavigate={onNavigate} openContact={openContact} message={message} />
  return <AlluraProductView catalog={catalog} imageIndex={imageIndex} setImageIndex={setImageIndex} variant={variant} setVariantId={setVariantId} price={price} money={money} favorite={favorite} setFavorite={setFavorite} quantity={quantity} setQuantity={setQuantity} adding={adding} addToCart={addToCart} onNavigate={onNavigate} openContact={openContact} message={message} />
  return <div className="product-page"><SiteHeader onNavigate={onNavigate} active="product" showCart /><main><div className="product-breadcrumb container"><button onClick={() => onNavigate('/')}>Trang chủ</button><ChevronRight size={14}/><span>Bộ sưu tập Đèn</span><ChevronRight size={14}/><b>{product.name}</b><span className="craft-badge"><i/> Chế tác thủ công giới hạn</span></div><section className="product-main container"><div className="product-gallery"><div className="product-stage"><img src={image?.image_url} alt={image?.alt_text || product.name}/><div className="product-badges"><span><Sparkles size={14}/> Chế tác thủ công</span><span className="gold-badge">NFC độc quyền</span></div><button className="zoom-button" title="Xem ảnh lớn"><ZoomIn size={17}/></button></div><div className="product-thumbs">{catalog.images.map((item, index) => <button key={item.id} className={index === imageIndex ? 'selected' : ''} onClick={() => setImageIndex(index)}><img src={item.image_url} alt={item.alt_text}/></button>)}</div><div className="product-benefits">{catalog.features.slice(0, 3).map(feature => <div key={feature.id}><Sparkles size={21}/><span><b>{feature.title}</b><small>{feature.description}</small></span></div>)}</div></div><div className="product-buy-card"><div className="product-eyebrow">{product.eyebrow}<span><i/> Sẵn sàng tư vấn</span></div><div className="product-title-row"><h1>{product.name}</h1><button className={favorite ? 'favorite active' : 'favorite'} onClick={() => setFavorite(!favorite)}><Heart size={20} fill={favorite ? 'currentColor' : 'none'}/></button></div><div className="product-rating"><span>{[1,2,3,4,5].map(star => <Star key={star} size={16} fill="currentColor"/> )}</span><b>{product.rating?.toFixed?.(1) || product.rating}</b><a href="#reviews">• {product.review_count} đánh giá</a></div><div className="product-price"><strong>{money(price)}</strong>{variant?.compare_at_price > price && <><del>{money(variant.compare_at_price)}</del><em>Tiết kiệm {money(variant.compare_at_price - price)}</em></>}</div><p className="product-description">{product.description}</p><div className="option-group"><label>Phiên bản <b>{variant?.name}</b></label><div className="option-grid">{catalog.variants.map(item => <button key={item.id} className={variant?.id === item.id ? 'selected' : ''} onClick={() => setVariantId(item.id)}>{item.name}<small>{money(item.price)}</small></button>)}</div></div><div className="buy-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)}><Plus size={15}/></button></div><button className="primary add-cart" onClick={addToCart} disabled={adding}><ShoppingBag size={17}/> {adding ? 'Đang thêm…' : 'Thêm vào giỏ hàng'}</button></div><button className="buy-now" onClick={() => openContact('form')}>Tư vấn & mua hàng <ArrowRight size={17}/></button><div className="product-contact-options"><button onClick={() => openContact('zalo')}><MessageCircle size={17}/> Zalo</button><button onClick={() => openContact('facebook')}><Share2 size={17}/> Facebook</button><button onClick={() => openContact('form')}><Mail size={17}/> Điền thông tin</button></div>{message && <div className="cart-message">✓ {message}</div>}<div className="delivery-notes"><span>✓ Tư vấn trực tiếp</span><span>✓ Không thanh toán trên app</span><span>✓ Seller xác nhận đơn</span></div></div></section><section className="product-story container"><div><div className="eyebrow">KHÔNG CHỈ LÀ MỘT CHIẾC ĐÈN</div><h2>Một món quà được<br/><em>thắp sáng bằng cảm xúc.</em></h2></div><p>{product.short_description}</p></section><section className="product-details container"><div className="detail-card"><h2>Điều gì làm Allura khác biệt?</h2><div className="feature-list">{catalog.features.map(feature => <div key={feature.id}><span><Sparkles size={17}/></span><div><b>{feature.title}</b><p>{feature.description}</p></div></div>)}</div></div><div className="spec-card"><h2>Thông số sản phẩm</h2>{catalog.specs.map(spec => <div key={spec.id}><span>{spec.label}</span><b>{spec.value}</b></div>)}</div></section><section id="reviews" className="product-review container"><div className="eyebrow">NHỮNG KHOẢNH KHẮC ĐƯỢC THẮP SÁNG</div><h2>“Món quà khiến mình<br/><em>cảm thấy được lắng nghe.”</em></h2><p>Trải nghiệm sản phẩm và các đánh giá sẽ được cập nhật từ dữ liệu đơn hàng thực tế.</p></section></main>{contactOpen && <div className="product-contact-overlay" role="dialog" aria-modal="true"><div className="product-contact-modal"><button className="product-contact-close" onClick={() => setContactOpen(false)} aria-label="Đóng"><X size={19}/></button><div className="eyebrow"><MessageCircle size={15}/> KẾT NỐI VỚI SELLER</div><h2>Để Allura tư vấn<br/><em>đúng nhu cầu của bạn.</em></h2><p className="contact-modal-copy">Bạn có thể nhắn qua Zalo/Facebook hoặc để lại thông tin để admin liên hệ lại.</p><div className="modal-contact-tabs"><button className={contactMethod === 'zalo' ? 'active' : ''} onClick={() => openContact('zalo')}><MessageCircle/> Zalo</button><button className={contactMethod === 'facebook' ? 'active' : ''} onClick={() => openContact('facebook')}><Share2/> Facebook</button><button className={contactMethod === 'form' ? 'active' : ''} onClick={() => { setContactMethod('form'); setInquirySent(false) }}><Mail/> Điền thông tin</button></div>{contactMethod === 'form' && (inquirySent ? <div className="inquiry-success"><CheckCircle2 size={28}/><h3>Đã gửi thông tin</h3><p>Admin sẽ liên hệ với bạn sớm để tư vấn và xác nhận đơn hàng.</p><button className="primary" onClick={() => setContactOpen(false)}>Đóng</button></div> : <form className="product-contact-form" onSubmit={submitInquiry}><div className="form-grid"><label>Họ và tên *<input name="name" value={form.name} onChange={changeForm} required placeholder="Tên của bạn"/></label><label>Số điện thoại *<input name="phone" value={form.phone} onChange={changeForm} required placeholder="090..."/></label><label>Email *<input type="email" name="email" value={form.email} onChange={changeForm} required placeholder="email@example.com"/></label><label>Địa chỉ nhận hàng *<input name="address" value={form.address} onChange={changeForm} required placeholder="Địa chỉ để admin tư vấn giao hàng"/></label><label className="wide">Ghi chú thêm<textarea name="note" value={form.note} onChange={changeForm} rows="3" placeholder="Màu sắc, số lượng, thời gian cần hàng..."/></label></div>{inquiryError && <div className="inquiry-error">{inquiryError}</div>}<button className="primary full" disabled={inquiryBusy}>{inquiryBusy ? 'Đang gửi thông tin…' : 'Gửi thông tin cho admin'} <ArrowRight size={17}/></button></form>)}</div></div>}</div>
}
