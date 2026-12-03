import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight,
  Heart, Instagram, Menu, Minus, Plus, Search, ShoppingBag, Truck, UserRound, X, ZoomIn,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { colourHex, money, products, type Colour, type Product } from './data'
import { useStore } from './StoreContext'

const sizes = ['S', 'M', 'L', 'XL', '2XL']
const thresholdValue = import.meta.env.VITE_FREE_DELIVERY_THRESHOLD
const shippingThreshold = thresholdValue === undefined ? 1200 : Number(thresholdValue)
if (!Number.isFinite(shippingThreshold) || shippingThreshold <= 0) {
  throw new Error('VITE_FREE_DELIVERY_THRESHOLD must be a positive number.')
}
const whatsappPhone = import.meta.env.VITE_WHATSAPP_PHONE?.replace(/\D/g, '') || ''
const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL?.trim() || ''
const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL?.trim() || ''
const supportHref = whatsappPhone
  ? `https://wa.me/${whatsappPhone}?text=Hi%20Tsonga%20Pride%20Co.%2C%20I%20need%20a%20hand%20with%20my%20order.`
  : supportEmail ? `mailto:${supportEmail}` : ''
const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.65, ease: [0.2, 0.65, 0.3, 0.9] as const },
}

function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [quickView, setQuickView] = useState<Product | null>(null)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = cartOpen || wishlistOpen || mobileOpen || searchOpen || Boolean(quickView) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen, wishlistOpen, mobileOpen, searchOpen, quickView])

  return (
    <div className="app-shell">
      <Announcement />
      <Header
        onCart={() => setCartOpen(true)}
        onWishlist={() => setWishlistOpen(true)}
        onSearch={() => setSearchOpen(true)}
        onMenu={() => setMobileOpen(true)}
      />
      <AnimatePresence mode="wait">
        <motion.main key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <Routes>
            <Route path="/" element={<Home onQuickView={setQuickView} />} />
            <Route path="/shop" element={<Shop onQuickView={setQuickView} />} />
            <Route path="/product/:productId" element={<ProductPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation" element={<ConfirmationPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} onCart={() => { setQuickView(null); setCartOpen(true) }} />
      <ToastHost />
      <SupportLink className="whatsapp-float"><span className="wa-dot" />Need a hand?</SupportLink>
    </div>
  )
}

function Announcement() {
  return <div className="announcement">FREE DELIVERY ON ORDERS OVER {money(shippingThreshold)} <span className="announcement-divider">·</span> SOUTH AFRICA</div>
}

function Header({ onCart, onWishlist, onSearch, onMenu }: { onCart: () => void; onWishlist: () => void; onSearch: () => void; onMenu: () => void }) {
  const { cartCount, wishlist } = useStore()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 26)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        <button className="icon-button mobile-menu-trigger" onClick={onMenu} aria-label="Open menu"><Menu size={21} /></button>
        <Link to="/" className="wordmark" aria-label="Tsonga Pride Co. home">
          <span>TSONGA<span className="wordmark-dot">.</span></span><small>PRIDE CO.</small>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/shop">Shop all</Link><a href="/#new-arrivals">New arrivals</a><a href="/#story">Our story</a><Link to="/track">Track order</Link>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-trigger" aria-label="Search products" onClick={onSearch}><Search size={19} /></button>
          <Link className="icon-button account-trigger" to="/account" aria-label="My account"><UserRound size={18} /></Link>
          <button className="icon-button wishlist-trigger" aria-label={`Open wishlist, ${wishlist.length} items`} onClick={onWishlist}>
            <Heart size={19} /><span className="header-count">{wishlist.length}</span>
          </button>
          <button className="icon-button cart-trigger" onClick={onCart} aria-label={`Open shopping bag, ${cartCount} items`}>
            <ShoppingBag size={19} /><span className="header-count">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  )
}

function Home({ onQuickView }: { onQuickView: (product: Product) => void }) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="eyebrow"><span className="eyebrow-line" /> TSONGA PRIDE CO. / FIRST DROP</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6 }}>Wear your<br /><span className="gradient-text">story.</span></motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>Graphic tees rooted in Tsonga identity,<br />made for everyday wear.</motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="hero-ctas">
            <Link to="/product/classic-black-tee" className="button button-light">SHOP THE FIRST DROP <ArrowRight size={16} /></Link>
            <a className="text-link hero-story-link" href="#story">OUR STORY <ArrowDown size={14} /></a>
          </motion.div>
          <div className="hero-note">THE COSMIC DICE TEE <span>·</span> {money(products[0].price)}</div>
        </div>
        <Link to="/product/classic-black-tee" className="hero-visual" aria-label="View the Cosmic Dice tee">
          <img src={`${import.meta.env.BASE_URL}images/BlackBack.jpg`} alt="Tsonga Pride graphic tee, cosmic dice roll design" className="hero-product-image" />
        </Link>
      </section>

      <div className="brand-note-bar"><span>GRAPHIC T-SHIRTS</span><span>MADE FOR EVERYDAY WEAR</span><span>R499 – R599</span></div>

      <section className="section-wrap featured-section" id="new-arrivals">
        <div className="section-heading">
          <motion.div {...fadeUp}><div className="eyebrow"><span className="eyebrow-line" /> THE FIRST DROP</div><h2>Find your<br /><span className="muted-title">new favourite.</span></h2></motion.div>
          <motion.div {...fadeUp} className="heading-side"><p>Four tees. Each with its own story.</p><Link className="text-link" to="/shop">SHOP ALL <ArrowRight size={14} /></Link></motion.div>
        </div>
        <div className="product-grid">
          {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} onQuickView={onQuickView} />)}
        </div>
      </section>

      <section className="manifesto" id="story">
        <div className="manifesto-image"><img src="/images/BlackBack1.jpg" alt="The Still Rolling Tee's illustrated back print" loading="lazy" /><div className="image-caption">THE STILL ROLLING TEE <span>BACK PRINT</span></div></div>
        <motion.div className="manifesto-copy" {...fadeUp}>
          <div className="eyebrow"><span className="eyebrow-line" /> ABOUT TSONGA PRIDE CO.</div>
          <h2>Culture in<br />the <span className="gradient-text">everyday.</span></h2>
          <p>We make graphic tees that bring Tsonga identity into everyday wear. The first drop pairs clean chest marks with bold back prints, each designed to be worn often and kept close.</p>
          <Link className="button button-outline" to="/shop">MEET THE COLLECTION <ArrowRight size={15} /></Link>
        </motion.div>
      </section>

      <section className="values-strip"><div><span className="value-icon">01</span><h3>Made to wear</h3><p>Everyday tees with an easy, familiar feel.</p></div><div><span className="value-icon">02</span><h3>Original artwork</h3><p>Each graphic has its own point of view.</p></div><div><span className="value-icon">03</span><h3>Rooted in identity</h3><p>Tsonga pride, worn your way.</p></div></section>

      <section className="newsletter">
        <div className="eyebrow"><span className="eyebrow-line" /> THE OCCASIONAL UPDATE</div><h2>Hear about<br /><span className="gradient-text">the next drop.</span></h2><p>New tees, collection news, and nothing you don’t need.</p>
        {subscribed ? <div className="subscribed-message"><Check size={18} /> SAVED ON THIS DEVICE. EMAIL DELIVERY NEEDS SETUP.</div> :
          <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); if (email.includes('@')) { const subscribers = JSON.parse(localStorage.getItem('tsonga-newsletter') || '[]') as string[]; localStorage.setItem('tsonga-newsletter', JSON.stringify([...new Set([...subscribers, email])])) ; setSubscribed(true) } }}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit" className="button button-light">COUNT ME IN <ArrowRight size={15} /></button></form>}
        <small>Preview only. Connect an email provider to send newsletter updates.</small>
      </section>
    </>
  )
}

function ProductCard({ product, index, onQuickView }: { product: Product; index: number; onQuickView: (product: Product) => void }) {
  const { wishlist, toggleWishlist } = useStore()
  const [imageBack, setImageBack] = useState(false)
  const wished = wishlist.includes(product.id)
  return (
    <motion.article className="product-card" {...fadeUp} transition={{ ...fadeUp.transition, delay: index * 0.08 }}>
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`} className="product-image-link" aria-label={`View ${product.name}`}>
          <img src={imageBack ? product.back : product.front} alt={`${product.name} front`} loading="lazy" onError={() => setImageBack(false)} />
          <img className="product-back-image" src={imageBack ? product.front : product.back} alt="" loading="lazy" />
        </Link>
        <span className="product-tag">{product.tag}</span>
        <button className={`heart-button ${wished ? 'is-wished' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={17} fill={wished ? 'currentColor' : 'none'} /></button>
        <button className="quick-view-button" onClick={() => onQuickView(product)}><ZoomIn size={15} /> QUICK VIEW</button>
        <button className="flip-image-button" onClick={() => setImageBack((value) => !value)} aria-label={`Show ${imageBack ? 'front' : 'back'} of ${product.name}`}><span>{imageBack ? 'BACK' : 'FRONT'}</span><ArrowRight size={13} /></button>
      </div>
      <div className="product-info">
        <div><Link to={`/product/${product.id}`} className="product-title">{product.name}</Link><p>{product.subtitle}</p></div>
        <strong>{money(product.price)}</strong>
      </div>
      <div className="product-colour-row"><span className="color-dot" style={{ backgroundColor: colourHex[product.color] }} /><span>{product.color}</span><span className="availability">● IN STOCK</span></div>
    </motion.article>
  )
}

function Shop({ onQuickView }: { onQuickView: (product: Product) => void }) {
  const [query, setQuery] = useState('')
  const [colour, setColour] = useState('All')
  const [size, setSize] = useState('All')
  const [maxPrice, setMaxPrice] = useState(1000)
  const [sort, setSort] = useState('featured')
  const [showFilters, setShowFilters] = useState(false)
  const filtered = useMemo(() => {
    const result = products.filter((product) =>
      `${product.name} ${product.subtitle}`.toLowerCase().includes(query.toLowerCase()) &&
      (colour === 'All' || product.color === colour) && product.price <= maxPrice &&
      (size === 'All' || product.sizes.includes(size)),
    )
    return [...result].sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'newest' ? b.created - a.created : sort === 'popular' ? b.popularity - a.popularity : b.popularity - a.popularity)
  }, [query, colour, size, maxPrice, sort])
  return (
    <div className="shop-page page-container">
      <Breadcrumb items={['Shop']} />
      <div className="shop-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE FULL ROTATION</div><h1>Shop all<span className="gradient-text">.</span></h1><p>Good things, made to be lived in.</p></div><span className="shop-count">0{filtered.length} PIECES</span></div>
      <div className="shop-toolbar"><div className="shop-search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find your next favourite" aria-label="Search products" /><kbd>↵</kbd></div><button className={`filter-toggle ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters((value) => !value)}>FILTER & SORT <ChevronDown size={15} /></button><label className="sort-control">SORT BY <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="popular">Most popular</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      <AnimatePresence>{showFilters && <motion.div className="filter-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><div className="filter-group"><label htmlFor="filter-color">COLOUR</label><select id="filter-color" value={colour} onChange={(e) => setColour(e.target.value)}><option>All</option><option>Black</option><option>Pink</option><option>White</option></select></div><div className="filter-group"><label htmlFor="filter-size">SIZE</label><select id="filter-size" value={size} onChange={(e) => setSize(e.target.value)}><option>All</option>{sizes.map((item) => <option key={item}>{item}</option>)}</select></div><div className="filter-group price-filter"><label htmlFor="filter-price">MAX PRICE <span>{money(maxPrice)}</span></label><input id="filter-price" type="range" min="400" max="1000" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} /></div><button className="clear-filters" onClick={() => { setColour('All'); setSize('All'); setMaxPrice(1000); setQuery('') }}>CLEAR ALL</button></motion.div>}</AnimatePresence>
      <div className="product-grid shop-grid">{filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} onQuickView={onQuickView} />)}</div>
      {filtered.length === 0 && <div className="empty-state"><span className="gold-star">✳</span><h3>Nothing in this lane.</h3><p>Try a different search or clear your filters.</p><button className="text-link" onClick={() => { setQuery(''); setColour('All'); setSize('All'); setMaxPrice(1000) }}>RESET FILTERS <ArrowRight size={14} /></button></div>}
    </div>
  )
}

function ProductPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const product = products.find((item) => item.id === productId) || products[0]
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const [selectedSize, setSelectedSize] = useState('')
  const [back, setBack] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const wished = wishlist.includes(product.id)
  useEffect(() => {
    setSelectedSize('')
    setBack(false)
    setQuantity(1)
    setAdded(false)
    const old = JSON.parse(localStorage.getItem('tsonga-recent') || '[]') as string[]
    const next = [product.id, ...old.filter((id) => id !== product.id)].slice(0, 4)
    localStorage.setItem('tsonga-recent', JSON.stringify(next))
    setRecent(next.filter((id) => id !== product.id))
  }, [product.id])
  const selectColor = (color: Colour) => {
    const variant = products.find((item) => item.color === color)
    if (variant) navigate(`/product/${variant.id}`)
  }
  const handleAdd = () => {
    if (!selectedSize) { showToast('Choose a size to keep going.'); return }
    for (let i = 0; i < quantity; i++) addToCart(product.id, selectedSize)
    setAdded(true)
    showToast(`${product.name} added to your bag`)
    window.setTimeout(() => setAdded(false), 1800)
  }
  return (
    <div className="product-page page-container">
      <Breadcrumb items={['Shop', product.name]} />
      <div className="product-detail">
        <div className="detail-gallery">
          <div className="detail-main-image" onClick={() => setZoom(true)}>
            <img src={back ? product.back : product.front} alt={`${product.name} ${back ? 'back' : 'front'} view`} />
            <button className="zoom-trigger" onClick={(e) => { e.stopPropagation(); setZoom(true) }} aria-label="Zoom product image"><ZoomIn size={18} /></button>
            <div className="gallery-caption">{back ? 'BACK VIEW' : 'FRONT VIEW'} <span>CLICK TO ZOOM</span></div>
          </div>
          <button className={`gallery-thumb ${!back ? 'selected' : ''}`} onClick={() => setBack(false)}><img src={product.front} alt="Front view thumbnail" /><span>FRONT</span></button>
          <button className={`gallery-thumb ${back ? 'selected' : ''}`} onClick={() => setBack(true)}><img src={product.back} alt="Back view thumbnail" /><span>BACK</span></button>
        </div>
        <div className="detail-info">
          <div className="detail-tag"><span className="live-dot" /> {product.tag} <span>·</span> <span>IN STOCK</span></div>
          <h1>{product.name}</h1><p className="detail-subtitle">{product.subtitle}</p>          <div className="detail-price">{money(product.price)}</div>
          <div className="detail-rule" />
          <p className="detail-description">{product.description}</p>
          <div className="detail-choice"><div className="choice-heading"><span>COLOUR</span><span>{product.color}</span></div><div className="colour-options">{(['Black', 'Pink', 'White'] as Colour[]).map((color) => <button key={color} className={`colour-choice ${product.color === color ? 'chosen' : ''}`} style={{ backgroundColor: colourHex[color] }} onClick={() => selectColor(color)} aria-label={`Select ${color}`} title={color}><span className="sr-only">{color}</span></button>)}</div></div>
          <div className="detail-choice"><div className="choice-heading"><span>SELECT SIZE</span><button className="size-guide" onClick={() => showToast('Size measurements are not available yet. Contact support before ordering.')}>SIZE GUIDE ↗</button></div>          <div className="size-options">{sizes.map((item) => <button key={item} className={`${selectedSize === item ? 'chosen' : ''} ${!product.sizes.includes(item) ? 'unavailable-size' : ''}`} disabled={!product.sizes.includes(item)} onClick={() => setSelectedSize(item)}>{item}</button>)}</div></div>
          <div className="detail-choice quantity-choice"><span>QUANTITY</span><div className="quantity-stepper"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={13} /></button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={13} /></button></div></div>
          <div className="detail-actions"><button className="button button-light add-button" onClick={handleAdd}>{added ? <><Check size={16} /> ADDED TO BAG</> : <>ADD TO BAG — {money(product.price * quantity)} <ShoppingBag size={16} /></>}</button><button className={`detail-wishlist ${wished ? 'is-wished' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label="Toggle wishlist"><Heart size={19} fill={wished ? 'currentColor' : 'none'} /></button></div>
          <div className="delivery-note"><Truck size={17} /><div><strong>Free delivery over {money(shippingThreshold)}</strong><span>Contact us for help with a return.</span></div></div>
          <div className="detail-accordion"><details><summary>THE DETAILS <ChevronDown size={15} /></summary><p>See the front and back artwork above. Materials and garment measurements will be added when confirmed.</p></details><details><summary>SHIPPING & RETURNS <ChevronDown size={15} /></summary><p>Free delivery on orders over {money(shippingThreshold)}. Return terms will be confirmed before launch; contact support for current assistance.</p></details></div>
        </div>
      </div>
      <section className="related-section"><div className="simple-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE REST OF THE STORY</div><h2>You might also like.</h2></div><Link to="/shop" className="text-link">SHOP ALL <ArrowRight size={14} /></Link></div><div className="product-grid">{products.filter((item) => item.id !== product.id).slice(0, 3).map((item, index) => <ProductCard key={item.id} product={item} index={index} onQuickView={(p) => navigate(`/product/${p.id}`)} />)}</div></section>
      {recent.length > 0 && <section className="recent-viewed"><div className="eyebrow"><span className="eyebrow-line" /> BACK FOR ANOTHER LOOK</div><h3>Recently viewed</h3><div className="recent-links">{recent.map((id) => { const item = products.find((p) => p.id === id); return item && <Link key={id} to={`/product/${id}`}><img src={item.front} alt="" /><span>{item.name}<small>{money(item.price)}</small></span><ArrowUpRight size={14} /></Link> })}</div></section>}
      <AnimatePresence>{zoom && <motion.div className="zoom-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(false)}><button aria-label="Close zoom"><X size={22} /></button><img src={back ? product.back : product.front} alt={`${product.name} enlarged`} onClick={(e) => e.stopPropagation()} /></motion.div>}</AnimatePresence>
    </div>
  )
}

function QuickViewModal({ product, onClose, onCart }: { product: Product | null; onClose: () => void; onCart: () => void }) {
  const { addToCart } = useStore()
  const [selectedSize, setSelectedSize] = useState('')
  const [back, setBack] = useState(false)
  useEffect(() => { setSelectedSize(''); setBack(false) }, [product?.id])
  if (!product) return null
  return <Modal onClose={onClose}><div className="quick-view"><div className="quick-image"><img src={back ? product.back : product.front} alt={product.name} /><button className="quick-flip" onClick={() => setBack((value) => !value)}>{back ? 'VIEW FRONT' : 'VIEW BACK'} <ArrowRight size={13} /></button></div><div className="quick-info"><div className="detail-tag"><span className="live-dot" /> {product.tag}</div><h2>{product.name}</h2><p>{product.subtitle}</p><strong>{money(product.price)}</strong><div className="detail-choice"><div className="choice-heading"><span>SIZE</span><Link to={`/product/${product.id}`} onClick={onClose} className="size-guide">FULL DETAILS ↗</Link></div><div className="size-options">{sizes.map((size) => <button key={size} className={`${selectedSize === size ? 'chosen' : ''} ${!product.sizes.includes(size) ? 'unavailable-size' : ''}`} disabled={!product.sizes.includes(size)} onClick={() => setSelectedSize(size)}>{size}</button>)}</div></div><button className="button button-light add-button" onClick={() => { if (!selectedSize) { showToast('Choose a size to keep going.'); return } addToCart(product.id, selectedSize); showToast(`${product.name} added to your bag`); onCart() }}>ADD TO BAG <ShoppingBag size={15} /></button><p className="quick-availability"><span className="live-dot" /> IN STOCK · READY TO SHIP</p></div></div></Modal>
}

function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => { const listener = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', listener); return () => window.removeEventListener('keydown', listener) }, [onClose])
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}><motion.div className="modal-panel" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.22 }}>{children}<button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button></motion.div></motion.div>
}

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, subtotal, removeFromCart, updateQuantity } = useStore()
  const [promo, setPromo] = useState(() => localStorage.getItem('tsonga-promo') || '')
  const [discount, setDiscount] = useState(() => localStorage.getItem('tsonga-promo') === 'PRIDE10' ? 0.1 : 0)
  const [promoError, setPromoError] = useState('')
  const deliveryLeft = Math.max(0, shippingThreshold - subtotal)
  return <AnimatePresence>{open && <><motion.div className="drawer-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.aside className="cart-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }} aria-label="Shopping bag">
    <div className="drawer-header"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR PICKS</div><h2>Your bag <span>({cart.reduce((sum, item) => sum + item.quantity, 0)})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Close cart"><X size={20} /></button></div>
    {cart.length > 0 && <div className="shipping-progress"><div className="shipping-progress-copy">{deliveryLeft > 0 ? <>You're <strong>{money(deliveryLeft)}</strong> away from free delivery</> : <strong>You've unlocked free delivery ✳</strong>}<Truck size={15} /></div><div className="progress-track"><span style={{ width: `${Math.min(100, subtotal / shippingThreshold * 100)}%` }} /></div></div>}
    <div className="cart-items">{cart.length ? cart.map((item) => { const product = products.find((p) => p.id === item.productId)!; return <div className="cart-item" key={item.key}><Link to={`/product/${product.id}`} onClick={onClose} className="cart-thumb"><img src={product.front} alt={product.name} /></Link><div className="cart-item-copy"><Link to={`/product/${product.id}`} onClick={onClose}>{product.name}</Link><span>{product.color} · Size {item.size}</span><strong>{money(product.price * item.quantity)}</strong><div className="cart-quantity"><button aria-label="Decrease quantity" onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={12} /></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={12} /></button></div></div><button className="remove-item" onClick={() => removeFromCart(item.key)} aria-label={`Remove ${product.name}`}><X size={15} /></button></div> }) : <div className="cart-empty"><div className="empty-bag-icon"><ShoppingBag size={27} /></div><h3>A good story starts here.</h3><p>Your bag is taking a breather. Go find something that feels like you.</p><Link className="button button-light" to="/shop" onClick={onClose}>EXPLORE THE SHOP <ArrowRight size={14} /></Link></div>}</div>
    {cart.length > 0 && <div className="cart-footer"><form className="promo-form" onSubmit={(e) => { e.preventDefault(); if (promo.trim().toUpperCase() === 'PRIDE10') { setDiscount(0.1); localStorage.setItem('tsonga-promo', 'PRIDE10'); setPromoError(''); showToast('PRIDE10 applied — 10% off!') } else { setPromoError('That code didn’t work. Try PRIDE10.'); setDiscount(0); localStorage.removeItem('tsonga-promo') } }}><input placeholder="PROMO CODE" value={promo} onChange={(e) => setPromo(e.target.value)} aria-label="Promo code" /><button type="submit">APPLY</button></form>{promoError && <p className="promo-error">{promoError}</p>}<div className="subtotal-line"><span>SUBTOTAL</span><strong>{money(subtotal * (1 - discount))}</strong></div><p className="tax-note">Delivery calculated at checkout.</p><Link className="button button-light checkout-button" to="/checkout" onClick={onClose}>CONTINUE TO CHECKOUT <ArrowRight size={16} /></Link><button className="continue-shopping" onClick={onClose}>KEEP LOOKING</button></div>}
  </motion.aside></>}</AnimatePresence>
}

function WishlistDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { wishlist, toggleWishlist } = useStore()
  const navigate = useNavigate()
  return <AnimatePresence>{open && <><motion.div className="drawer-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.aside className="cart-drawer wishlist-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }} aria-label="Wishlist"><div className="drawer-header"><div><div className="eyebrow"><span className="eyebrow-line" /> THE KEEPERS</div><h2>Your wishlist <span>({wishlist.length})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Close wishlist"><X size={20} /></button></div>  <div className="cart-items">{wishlist.length ? wishlist.map((id) => { const product = products.find((item) => item.id === id); if (!product) return null; return <div className="cart-item wishlist-item" key={id}><button className="cart-thumb" onClick={() => { navigate(`/product/${id}`); onClose() }} aria-label={`View ${product.name}`}><img src={product.front} alt={product.name} /></button><div className="cart-item-copy"><button className="wishlist-product-link" onClick={() => { navigate(`/product/${id}`); onClose() }}>{product.name}</button><span>{product.color} · {money(product.price)}</span><button className="wishlist-add" onClick={() => { navigate(`/product/${id}`); onClose() }}>CHOOSE A SIZE <ArrowRight size={12} /></button></div><button className="remove-item" onClick={() => toggleWishlist(id)} aria-label={`Remove ${product.name} from wishlist`}><X size={15} /></button></div> }) : <div className="cart-empty"><div className="empty-bag-icon"><Heart size={25} /></div><h3>Keep the ones you love.</h3><p>Tap the heart on any piece and it’ll be waiting right here next time.</p><Link className="button button-light" to="/shop" onClick={onClose}>FIND YOUR FAVOURITES <ArrowRight size={14} /></Link></div>}</div>{wishlist.length > 0 && <div className="cart-footer"><Link className="button button-light checkout-button" to="/shop" onClick={onClose}>KEEP EXPLORING <ArrowRight size={15} /></Link></div>}</motion.aside></>}</AnimatePresence>
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const results = products.filter((item) => `${item.name} ${item.subtitle}`.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
  useEffect(() => { if (open) setQuery('') }, [open])
  return <AnimatePresence>{open && <><motion.div className="search-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.div className="search-overlay" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -15, opacity: 0 }}><div className="search-overlay-inner"><Search size={21} /><input autoFocus placeholder="What are you looking for?" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && onClose()} /><button onClick={onClose} aria-label="Close search"><X size={20} /></button></div>{query && <div className="search-results">{results.length ? results.map((product) => <button key={product.id} onClick={() => { navigate(`/product/${product.id}`); onClose() }}><img src={product.front} alt="" /><span>{product.name}<small>{product.subtitle}</small></span><strong>{money(product.price)}</strong><ArrowUpRight size={15} /></button>) : <p>No pieces found. Try “tee” or “black”.</p>}<Link to="/shop" onClick={onClose} className="text-link">VIEW ALL RESULTS <ArrowRight size={14} /></Link></div>}</motion.div></>}</AnimatePresence>
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <><motion.div className="drawer-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.nav className="mobile-menu" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 28 }} aria-label="Mobile navigation"><div className="mobile-menu-top"><Link to="/" onClick={onClose} className="wordmark"><span>TSONGA<span className="wordmark-dot">.</span></span><small>PRIDE CO.</small></Link><button className="icon-button" onClick={onClose} aria-label="Close menu"><X size={20} /></button></div><div className="mobile-menu-links"><Link to="/shop" onClick={onClose}>Shop all <ArrowRight size={18} /></Link><a href="/#new-arrivals" onClick={onClose}>New arrivals <ArrowRight size={18} /></a><a href="/#story" onClick={onClose}>Our story <ArrowRight size={18} /></a><Link to="/account" onClick={onClose}>My account <ArrowRight size={18} /></Link><Link to="/track" onClick={onClose}>Track order <ArrowRight size={18} /></Link></div><div className="mobile-menu-bottom"><span>ROOTED IN CULTURE. MADE FOR EVERYWHERE.</span><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={16} /> @TSONGAPRIDECO</a></div></motion.nav></>}</AnimatePresence>
}

function AccountPage() {
  const [email, setEmail] = useState('')
  const [signedIn, setSignedIn] = useState(false)
  const [orders] = useState(() => { try { return JSON.parse(localStorage.getItem('tsonga-orders') || '[]') as { reference: string; total: number; date: string }[] } catch { return [] } })
  return <div className="page-container account-page"><Breadcrumb items={['My account']} /><div className="account-layout"><aside className="account-aside"><div className="eyebrow"><span className="eyebrow-line" /> THE INNER CIRCLE</div><h1>Your<br /><span className="muted-title">corner.</span></h1><p>Your orders, your details, your next favourite thing.</p></aside><div className="account-content"><div className="account-card"><div className="eyebrow"><span className="eyebrow-line" /> {signedIn ? 'WELCOME BACK' : 'MEMBER ACCESS'}</div><h2>{signedIn ? 'You’re on the list.' : 'Make yourself at home.'}</h2><p>{signedIn ? `Signed in locally as ${email}. Account sync will be available when connected.` : 'Enter your email to view your order history. Account sign-in is ready for Supabase or Firebase integration.'}</p>{!signedIn && <form className="account-form" onSubmit={(e) => { e.preventDefault(); setSignedIn(true) }}><label htmlFor="account-email">EMAIL ADDRESS</label><input id="account-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /><button className="button button-light">CONTINUE WITH EMAIL <ArrowRight size={15} /></button></form>}</div><div className="order-history"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR HISTORY</div><h2>Orders & returns</h2></div>{orders.length ? orders.map((order) => <div className="order-row" key={order.reference}><div><strong>{order.reference}</strong><span>{order.date}</span></div><span className="order-status"><span className="live-dot" /> CONFIRMED</span><strong>{money(order.total)}</strong><Link to="/track">TRACK <ArrowUpRight size={13} /></Link></div>) : <div className="order-empty"><ShoppingBag size={18} /><p>No orders yet. Your first chapter is waiting.</p><Link to="/shop" className="text-link">EXPLORE THE SHOP <ArrowRight size={14} /></Link></div>}</div></div></div></div>
}

function TrackPage() {
  const [reference, setReference] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  return <div className="page-container track-page"><Breadcrumb items={['Track order']} /><div className="track-card"><div className="eyebrow"><span className="eyebrow-line" /> ORDER SUPPORT</div><h1>Track your<br /><span className="gradient-text">order.</span></h1><p>Enter your order number to view its current status.</p><form className="track-form" onSubmit={(e) => { e.preventDefault(); const orders = JSON.parse(localStorage.getItem('tsonga-orders') || '[]') as { reference: string }[]; if (orders.some((order) => order.reference === reference.trim().toUpperCase())) { setSubmitted(true); setError('') } else { setSubmitted(false); setError('We couldn’t find that order number. Check your confirmation email and try again.') } }}><label htmlFor="track-ref">ORDER NUMBER</label><div><input id="track-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="TPC-000000" required /><button className="button button-light">FIND MY ORDER <ArrowRight size={15} /></button></div></form>{error && <p className="form-error">{error}</p>}{submitted && <div className="track-result"><span className="live-dot" /><div><strong>Order confirmed</strong><p>Your order is being prepared. Tracking updates will appear here once your parcel ships.</p><small>LIVE CARRIER TRACKING REQUIRES A SHIPPING PARTNER INTEGRATION.</small></div></div>}<div className="track-help">Need a hand? <SupportLink className="track-support-link">{supportHref ? (whatsappPhone ? 'Talk to us on WhatsApp' : 'Email us') : 'Support setup required'} <ArrowUpRight size={13} /></SupportLink></div></div></div>
}

function CheckoutPage() {
  const { cart, subtotal, clearCart } = useStore()
  const navigate = useNavigate()
  const [promo, setPromo] = useState(() => localStorage.getItem('tsonga-promo') || '')
  const [discount, setDiscount] = useState(() => localStorage.getItem('tsonga-promo') === 'PRIDE10' ? 0.1 : 0)
  const [message, setMessage] = useState('')
  const total = subtotal * (1 - discount)
  const handleCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cart.length) return
    const reference = `TPC-${Math.floor(100000 + Math.random() * 900000)}`
    const orderTotal = total + (subtotal >= shippingThreshold ? 0 : 85)
    const existing = JSON.parse(localStorage.getItem('tsonga-orders') || '[]') as unknown[]
    localStorage.setItem('tsonga-orders', JSON.stringify([{ reference, total: orderTotal, date: new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium' }).format(new Date()) }, ...existing]))
    localStorage.setItem('tsonga-last-order', JSON.stringify({ reference, total: orderTotal }))
    localStorage.removeItem('tsonga-promo')
    clearCart()
    navigate('/order-confirmation')
  }
  if (!cart.length) return <div className="page-container checkout-empty"><div className="eyebrow"><span className="eyebrow-line" /> ALMOST THERE</div><h1>Your bag’s<br /><span className="muted-title">taking a breather.</span></h1><p>There’s nothing to check out just yet.</p><Link to="/shop" className="button button-light">BACK TO THE SHOP <ArrowRight size={15} /></Link></div>
  return <div className="page-container checkout-page"><Breadcrumb items={['Checkout']} /><div className="checkout-layout"><div><div className="eyebrow"><span className="eyebrow-line" /> QUICK, SIMPLE & CLEAR</div><h1>One last<br /><span className="gradient-text">thing.</span></h1><p className="checkout-intro">This is a demo checkout. No payment is collected. Connect a secure payment provider such as PayFast or Stripe before launch.</p><form className="checkout-form" onSubmit={handleCheckout}><div className="checkout-section-title"><span>01</span><h2>Where should we send it?</h2></div><div className="form-two-col"><Field label="FIRST NAME" required /><Field label="LAST NAME" required /></div><Field label="EMAIL ADDRESS" type="email" required /><Field label="PHONE NUMBER" type="tel" required /><Field label="STREET ADDRESS" required /><div className="form-two-col"><Field label="CITY" required /><Field label="POSTAL CODE" required /></div><label className="checkout-checkbox"><input type="checkbox" required /><span>I understand this is a demo checkout and no payment will be taken.</span></label><button className="button button-light checkout-submit">PLACE DEMO ORDER <ArrowRight size={16} /></button><p className="payment-disclaimer">Payment gateway integration required to process real transactions.</p></form></div><aside className="checkout-summary"><div className="eyebrow"><span className="eyebrow-line" /> YOUR BAG</div><h2>Order summary</h2>{cart.map((item) => { const product = products.find((p) => p.id === item.productId)!; return <div className="summary-item" key={item.key}><img src={product.front} alt="" /><div><strong>{product.name}</strong><span>{product.color} · {item.size} · Qty {item.quantity}</span></div><b>{money(product.price * item.quantity)}</b></div> })}<form className="checkout-promo" onSubmit={(e) => { e.preventDefault(); if (promo.trim().toUpperCase() === 'PRIDE10') { setDiscount(0.1); localStorage.setItem('tsonga-promo', 'PRIDE10'); setMessage('PRIDE10 applied — 10% off!') } else { setDiscount(0); localStorage.removeItem('tsonga-promo'); setMessage('Code not recognised. Try PRIDE10.') } }}><input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="PROMO CODE" aria-label="Promo code" /><button>APPLY</button></form>{message && <p className="promo-result">{message}</p>}<div className="summary-line"><span>SUBTOTAL</span><strong>{money(subtotal)}</strong></div>{discount > 0 && <div className="summary-line discount-line"><span>PRIDE10 · 10% OFF</span><strong>−{money(subtotal * discount)}</strong></div>}<div className="summary-line"><span>DELIVERY</span><strong>{subtotal >= shippingThreshold ? 'FREE' : 'R85'}</strong></div><div className="summary-total"><span>TOTAL</span><strong>{money(total + (subtotal >= shippingThreshold ? 0 : 85))}</strong></div></aside></div></div>
}

function Field({ label, type = 'text', required = false }: { label: string; type?: string; required?: boolean }) {
  return <label className="form-field"><span>{label}{required && ' *'}</span><input type={type} required={required} /></label>
}

function ConfirmationPage() {
  const order = (() => { try { return JSON.parse(localStorage.getItem('tsonga-last-order') || 'null') as { reference: string; total: number } | null } catch { return null } })()
  return <div className="page-container confirmation-page"><div className="confirmation-mark"><Check size={26} /></div><div className="eyebrow"><span className="eyebrow-line" /> THAT’S A WRAP</div><h1>Good choice.<br /><span className="gradient-text">Great story.</span></h1><p>Your demo order has been confirmed. No payment was taken.</p>{order && <div className="confirmation-order"><span>ORDER REFERENCE</span><strong>{order.reference}</strong><span>DEMO TOTAL</span><strong>{money(order.total)}</strong></div>}<div className="confirmation-actions"><Link to="/track" className="button button-light">TRACK THIS ORDER <ArrowRight size={15} /></Link><Link to="/shop" className="text-link">KEEP EXPLORING <ArrowUpRight size={14} /></Link></div><small>Real payments and carrier updates are not active yet. Connect a payment provider and shipping integration to go live.</small></div>
}

function Breadcrumb({ items }: { items: string[] }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">HOME</Link><ChevronRight size={12} />{items.map((item, index) => <span key={item}>{index < items.length - 1 ? <><Link to="/shop">{item.toUpperCase()}</Link><ChevronRight size={12} /></> : <span aria-current="page">{item.toUpperCase()}</span>}</span>)}</nav>
}

function Footer() {
  const [email, setEmail] = useState('')
  const [ok, setOk] = useState(false)
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Link to="/" className="wordmark"><span>TSONGA<span className="wordmark-dot">.</span></span><small>PRIDE CO.</small></Link><p>Graphic tees rooted in Tsonga identity.</p>{instagramUrl ? <a href={instagramUrl} target="_blank" rel="noreferrer" className="footer-social"><Instagram size={15} /> FOLLOW ON INSTAGRAM</a> : <span className="footer-social unavailable-social"><Instagram size={15} /> INSTAGRAM LINK TO ADD</span>}</div><div className="footer-column"><span>EXPLORE</span><Link to="/shop">Shop all</Link><a href="/#new-arrivals">New arrivals</a><a href="/#story">Our story</a><Link to="/account">My account</Link></div><div className="footer-column"><span>HERE TO HELP</span><Link to="/track">Track an order</Link><SupportLink className="support-link">Shipping & returns</SupportLink><SupportLink className="support-link">Get in touch</SupportLink><SupportLink className="support-link">{whatsappPhone ? 'WhatsApp us' : 'WhatsApp support setup'}</SupportLink></div><div className="footer-signup"><span>THE OCCASIONAL UPDATE</span><p>Email signup preview. Provider setup needed to send updates.</p>{ok ? <div className="footer-subscribed"><Check size={14} /> SAVED IN THIS BROWSER</div> : <form onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) { const subscribers = JSON.parse(localStorage.getItem('tsonga-newsletter') || '[]') as string[]; localStorage.setItem('tsonga-newsletter', JSON.stringify([...new Set([...subscribers, email])])) ; setOk(true) } }}><input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} required aria-label="Email for newsletter" /><button aria-label="Save email for updates"><ArrowRight size={16} /></button></form>}</div></div><div className="footer-bottom"><span>© 2026 TSONGA PRIDE CO.</span><div><span>EVERYDAY T-SHIRTS, WITH A POINT OF VIEW</span><span className="footer-sun">✳</span></div><span>DEMO CHECKOUT · ZAR</span></div></footer>
}

function SupportLink({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!supportHref) {
    return <button type="button" className={className} aria-label="Support contact is not configured" onClick={() => showToast('Add VITE_WHATSAPP_PHONE or VITE_SUPPORT_EMAIL to enable support contact.')}>{children}</button>
  }
  return <a className={className} href={supportHref} target={whatsappPhone ? '_blank' : undefined} rel={whatsappPhone ? 'noreferrer' : undefined}>{children}</a>
}

function NotFound() {
  return <div className="page-container not-found"><div className="eyebrow"><span className="eyebrow-line" /> WRONG TURN</div><h1>Not this<br /><span className="gradient-text">story.</span></h1><p>That page doesn't exist. The good stuff is still right here.</p><Link to="/" className="button button-light"><ArrowLeft size={15} /> BACK HOME</Link></div>
}

function ToastHost() {
  const [toast, setToast] = useState('')
  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<string>
      setToast(custom.detail)
      window.setTimeout(() => setToast(''), 2600)
    }
    window.addEventListener('tsonga-toast', handler)
    return () => window.removeEventListener('tsonga-toast', handler)
  }, [])
  return <AnimatePresence>{toast && <motion.div className="toast-message" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={15} /> {toast}</motion.div>}</AnimatePresence>
}

function showToast(message: string) {
  window.dispatchEvent(new CustomEvent('tsonga-toast', { detail: message }))
}

export default App
