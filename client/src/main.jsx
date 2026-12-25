import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{BrowserRouter,Routes,Route,Link,useNavigate,useParams}from'react-router-dom';
import{ShoppingBag,Menu,X,ArrowRight,Search,User,Package,LayoutDashboard,Plus,Trash2,CheckCircle2}from'lucide-react';import{api}from'./api';import{useCart}from'./store/cart';import'./style.css';
function App(){const [user,setUser]=useState(null),[menu,setMenu]=useState(false);useEffect(()=>{api.get('/auth/me').then(x=>setUser(x.data.user)).catch(()=>{})},[]);return <><div className="announcement">HANDMADE WITH CARE Â· FREE SHIPPING ON ORDERS ABOVE 999</div><header className="nav"><button className="icon-btn mobile" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><Link className="brand" to="/">FORING<span>OBJECTS MADE WITH FEELING</span></Link><nav className={menu?'open':''}><Link onClick={()=>setMenu(false)} to="/shop">SHOP</Link><a href="/#story" onClick={()=>setMenu(false)}>OUR STORY</a><Link onClick={()=>setMenu(false)} to="/custom-order"></Link></nav><div className="nav-actions">{user?.role==='admin'&&<Link to="/admin" aria-label="Admin dashboard"><LayoutDashboard size={19}/></Link>}<Link to={user?'/account':'/login'} aria-label="Account"><User size={19}/></Link><Link to="/cart" className="cart-link"><ShoppingBag size={19}/><b>{useCart(s=>s.count())}</b></Link></div></header><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:slug" element={<Product/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout user={user} setUser={setUser}/>}/><Route path="/login" element={<Auth setUser={setUser}/>}/><Route path="/register" element={<Auth setUser={setUser} register/>}/><Route path="/account" element={<Account user={user}/>}/><Route path="/admin/*" element={<Admin user={user}/>}/><Route path="/custom-order" element={<Custom/>}/><Route path="*" element={<div className="section"><h2>Page not found</h2><Link className="btn" to="/">Back home</Link></div>}/></Routes><footer><div><Link className="brand" to="/">FORING</Link><p>Little pieces, thoughtfully made.</p></div><div><b>EXPLORE</b><Link to="/shop">Shop all</Link><Link to="/custom-order"></Link><a href="mailto:hello@foring.in">Contact</a></div><div><b>HELP</b><Link to="/account">My orders</Link><span>Shipping & returns</span><span>Privacy policy</span></div><small>Â© {new Date().getFullYear()} FORING. Made slowly, made with love.</small></footer></>}
function Home(){const [products,setProducts]=useState([]),[cats,setCats]=useState([]);useEffect(()=>{api.get('/products?featured=true').then(r=>setProducts(r.data.items)).catch(()=>{});api.get('/categories').then(r=>setCats(r.data)).catch(()=>{})},[]);return <><section className="hero"><div className="hero-copy"><p className="eyebrow">SMALL BATCH Â· HANDMADE Â· FULL OF HEART</p><h1>Made by hand.<br/><i>Meant to be kept.</i></h1><p>Playful clay pieces and thoughtful little objects, shaped slowly and finished with love.</p><Link className="btn" to="/shop">EXPLORE THE COLLECTION <ArrowRight size={16}/></Link></div><div className="hero-art"><div className="art-circle"><span>FORING</span></div><div className="art-note">A little imperfect.<br/>A lot of personality.</div></div><div className="hero-bottom">HANDMADE IN INDIA <span>01 / 04</span></div></section><section className="section"><div className="section-head"><div><p className="eyebrow">FIND YOUR LITTLE SOMETHING</p><h2>Shop by category</h2></div><Link to="/shop" className="text-link">VIEW ALL <ArrowRight size={15}/></Link></div><div className="category-grid">{cats.map((c,i)=><Link to={'/shop?category='+c._id} className={'category-tile tile'+i} key={c._id}><span>0{i+1}</span><h3>{c.name}</h3><b>EXPLORE</b></Link>)}</div></section><section className="section featured"><div className="section-head"><div><p className="eyebrow">THE ONES YOU LOVE</p><h2>Featured pieces</h2></div><Link to="/shop" className="text-link">SHOP EVERYTHING <ArrowRight size={15}/></Link></div><ProductGrid products={products}/></section><section className="story" id="story"><div className="story-art"><div className="story-stamp">MADE<br/>SLOWLY</div></div><div><p className="eyebrow">A NOTE FROM THE MAKER</p><h2>Not factory perfect.<br/><i>Human perfect.</i></h2><p>Every Foring piece begins as a small idea and takes shape by hand. Tiny variations are part of the story â€” no two pieces are exactly alike.</p><Link className="text-link" to="/custom-order"> </Link></div></section><section className="quote"><span>Foring</span><h2>Little things can hold<br/>a lot of meaning.</h2><p>THOUGHTFULLY MADE BY FORING</p></section></>}
function ProductGrid({products}){const add=useCart(s=>s.add);if(!products.length)return <div className="empty">New handmade pieces are coming soon.</div>;return <div className="product-grid">{products.map(p=><article className="product-card" key={p._id}><Link to={'/product/'+p.slug} className="product-photo"><ProductVisual product={p}/>{p.isFeatured&&<label>FEATURED</label>}</Link><div className="product-info"><div><Link to={'/product/'+p.slug}>{p.name}</Link><p>{p.category?.name||'Handmade'}</p></div><strong>{p.discountPrice??p.price}</strong></div><button className="add-small" onClick={()=>add(p)}>ADD TO BAG +</button></article>)}</div>}
function ProductVisual({product}){return product.images?.[0]?<img src={product.images[0]} alt={product.name}/>:<div className="product-placeholder"><span>{product.name?.split(' ').map(w=>w[0]).join('').slice(0,2)}</span><small>FORING Â· HANDMADE</small></div>}
function Shop(){const [products,setProducts]=useState([]),[cats,setCats]=useState([]),[q,setQ]=useState(''),[sort,setSort]=useState('newest');const load=()=>api.get('/products',{params:{q,sort}}).then(r=>setProducts(r.data.items)).catch(()=>{});useEffect(()=>{api.get('/categories').then(r=>setCats(r.data));load()},[]);return <section className="section"><p className="eyebrow">THE FORING COLLECTION</p><h1 className="page-title">Find your favourite.</h1><div className="shop-tools"><label className="search"><Search size={17}/><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()} placeholder="Search pieces..."/></label><select value={sort} onChange={e=>{setSort(e.target.value);setTimeout(load,0)}}><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select><button className="btn btn-dark" onClick={load}>SEARCH</button></div><div className="chips"><button onClick={()=>{setQ('');setTimeout(load,0)}}>ALL PIECES</button>{cats.map(c=><button key={c._id} onClick={()=>api.get('/products',{params:{category:c._id}}).then(r=>setProducts(r.data.items))}>{c.name}</button>)}</div><ProductGrid products={products}/></section>}
function Product(){const {slug}=useParams(),[p,setP]=useState(null),add=useCart(s=>s.add);useEffect(()=>{api.get('/products/'+slug).then(r=>setP(r.data)).catch(()=>{})},[slug]);if(!p)return <div className="section">Loading productâ€¦</div>;return <section className="section product-detail"><div className="detail-photo"><ProductVisual product={p}/></div><div className="detail-copy"><p className="eyebrow">{p.category?.name}</p><h1>{p.name}</h1><h3>{p.discountPrice??p.price}</h3><p>{p.description}</p><p><b>Materials:</b> {p.materials||'Handmade clay'}</p><p><b>Preparation:</b> {p.preparationTime||'4 business days'}</p><p><b>Availability:</b> {p.stock>0?`${p.stock} available`:'Currently sold out'}</p><button className="btn" disabled={!p.stock} onClick={()=>add(p)}>ADD TO BAG <ShoppingBag size={16}/></button><div className="cod-note"> CASH ON DELIVERY AVAILABLE<br/> Carefully packed by hand</div></div></section>}
function Cart(){const items=useCart(s=>s.items),remove=useCart(s=>s.remove),qty=useCart(s=>s.qty),subtotal=useCart(s=>s.subtotal());return <section className="section"><p className="eyebrow">YOUR PICKS</p><h1 className="page-title">Shopping bag</h1>{!items.length?<div className="empty">Your bag is waiting for something lovely.<p><Link className="btn" to="/shop">EXPLORE SHOP</Link></p></div>:<div className="cart-layout"><div>{items.map(p=><div className="cart-row" key={p._id}><div className="cart-thumb"><ProductVisual product={p}/></div><div className="cart-desc"><b>{p.name}</b><span>{p.discountPrice??p.price}</span><div className="quantity"><button onClick={()=>qty(p._id,p.quantity-1)}>-</button>{p.quantity}<button onClick={()=>qty(p._id,p.quantity+1)}>+</button></div></div><button className="icon-btn" onClick={()=>remove(p._id)}><Trash2 size={17}/></button></div>)}</div><aside className="summary"><h3>ORDER SUMMARY</h3><p>Subtotal <b>{subtotal}</b></p><p>Shipping <b>{subtotal>=999?'FREE':'60'}</b></p><hr/><h2>Total <b>{subtotal+(subtotal>=999?0:60)}</b></h2><p className="muted">Payment method: Cash on Delivery</p><Link className="btn full" to="/checkout">PROCEED TO CHECKOUT <ArrowRight size={16}/></Link></aside></div>}</section>}
function Checkout({user,setUser}){const items=useCart(s=>s.items),subtotal=useCart(s=>s.subtotal()),clear=useCart(s=>s.clear),nav=useNavigate();const [form,setForm]=useState({name:user?.name||'',phone:user?.phone||'',address:'',pincode:'',city:'',state:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false);useEffect(()=>{if(user)setForm(f=>({...f,name:f.name||user.name,phone:f.phone||user.phone||''}))},[user]);const change=e=>setForm({...form,[e.target.name]:e.target.value});async function place(e){e.preventDefault();setError('');if(!user){nav('/login');return}setBusy(true);try{const r=await api.post('/orders',{items:items.map(x=>({productId:x._id,quantity:x.quantity})),shippingAddress:form});clear();nav('/account',{state:{success:'Order placed successfully',order:r.data}})}catch(e){setError(e.response?.data?.message||'Could not place order')}finally{setBusy(false)}}if(!items.length)return <div className="section empty">Your bag is empty. <Link to="/shop">Shop now</Link></div>;return <section className="section narrow"><p className="eyebrow">ALMOST YOURS</p><h1 className="page-title">Delivery details</h1><form className="form" onSubmit={place}><div className="form-grid">{[['name','Full name'],['phone','Phone number'],['pincode','PIN code'],['city','City'],['state','State']].map(([n,l])=><label key={n}>{l}<input name={n} value={form[n]} onChange={change} required/></label>)}</div><label>Full delivery address<textarea name="address" value={form.address} onChange={change} required rows="3"/></label><div className="cod-box"><b>â—‰ CASH ON DELIVERY</b><p>Pay in cash when your order reaches your doorstep. No online payment is collected on this website.</p></div><div className="summary-line">Order total <b>{subtotal+(subtotal>=999?0:60)}</b></div>{error&&<p className="error">{error}</p>}<button className="btn full" disabled={busy}>{busy?'PLACING ORDERâ€¦':'PLACE COD ORDER'}</button></form></section>}
function Auth({setUser,register=false}){const nav=useNavigate(),[form,setForm]=useState({name:'',email:'',password:'',phone:''}),[error,setError]=useState('');async function submit(e){e.preventDefault();try{const r=await api.post(register?'/auth/register':'/auth/login',form);setUser(r.data.user);nav(r.data.user.role==='admin'?'/admin':'/account')}catch(e){setError(e.response?.data?.message||'Could not continue')}}return <section className="section narrow"><p className="eyebrow">WELCOME TO FORING</p><h1 className="page-title">{register?'Create account':'Good to see you.'}</h1><form className="form" onSubmit={submit}>{register&&<label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>{register&&<label>Phone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label>}<label>Password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<p className="error">{error}</p>}<button className="btn full">{register?'CREATE ACCOUNT':'LOG IN'}</button><p className="muted">{register?'Already have an account?':'New to Foring?'} <Link to={register?'/login':'/register'}>{register?'Log in':'Create an account'}</Link></p></form></section>}
function Account({user}){const [orders,setOrders]=useState([]),[msg,setMsg]=useState('');useEffect(()=>{if(user)api.get('/user/orders').then(r=>setOrders(r.data)).catch(()=>{})},[user]);if(!user)return <div className="section empty">Please <Link to="/login">log in</Link> to view your orders.</div>;return <section className="section"><p className="eyebrow">YOUR FORING ACCOUNT</p><h1 className="page-title">Hello, {user.name}.</h1>{msg&&<p className="success">{msg}</p>}<div className="section-head"><h2>Your orders</h2></div>{orders.length?orders.map(o=><div className="order-card" key={o._id}><div><b>Order #{o._id.slice(-7).toUpperCase()}</b><p>{new Date(o.createdAt).toLocaleDateString()} Â· {o.items.length} item(s)</p></div><div><b>{o.totalAmount}</b><p>{o.orderStatus} Â· COD</p></div></div>):<div className="empty">No orders yet. Your next favourite is waiting. <Link to="/shop">Shop now</Link></div>}</section>}
function Admin({ user }) {
  const EMPTY_PRODUCT = {
    name: "", description: "", category: "", price: "", discountPrice: "",
    stock: "0", materials: "", preparationTime: "", images: "",
    isFeatured: false, isActive: true
  };

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState("products");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  const messageFrom = (e, fallback) =>
    e.response?.data?.message || e.message || fallback;

  const refresh = async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/orders"),
        api.get("/admin/products"),
        api.get("/admin/categories")
      ]);
      setStats(results[0].data);
      setOrders(results[1].data);
      setProducts(results[2].data);
      setCategories(results[3].data);
    } catch (e) {
      setError(messageFrom(e, "Could not load admin data. Check your connection and admin access."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") refresh();
  }, [user]);

  if (!user || user.role !== "admin") {
    return (
      <section className="section empty">
        This area is for authorised administrators only.
        <p><Link to="/login">Log in</Link></p>
      </section>
    );
  }

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setError("");
    setNotice("");
    setShowProductForm(true);
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category?._id || product.category || "",
      price: String(product.price ?? ""),
      discountPrice: product.discountPrice == null ? "" : String(product.discountPrice),
      stock: String(product.stock ?? 0),
      materials: product.materials || "",
      preparationTime: product.preparationTime || "",
        images: Array.isArray(product.images) ? product.images.join(", ") : "",
      isFeatured: Boolean(product.isFeatured),
      isActive: product.isActive !== false
    });
    setError("");
    setNotice("");
    setShowProductForm(true);
  };

  const updateForm = (key, value) =>
    setForm(current => ({ ...current, [key]: value }));

  const saveProduct = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.name.trim()) return setError("Enter a product name.");
    if (!form.category) return setError("Choose a category.");
    if (form.price === "" || Number(form.price) < 0) return setError("Enter a valid price.");
    if (form.discountPrice !== "" && Number(form.discountPrice) < 0) return setError("Enter a valid discount price.");
    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) return setError("Stock must be a whole number of 0 or more.");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      materials: form.materials.trim(),
      preparationTime: form.preparationTime.trim(),
        images: form.images.split(/[,]+/).map(x => x.trim()).filter(Boolean),
      isFeatured: Boolean(form.isFeatured),
      isActive: Boolean(form.isActive)
    };

    if (form.discountPrice !== "") payload.discountPrice = Number(form.discountPrice);

    setSaving(true);
    try {
      if (editingId) {
        await api.put("/admin/products/" + editingId, payload);
        setNotice("Product updated successfully.");
      } else {
        await api.post("/admin/products", payload);
        setNotice("Product added successfully.");
      }
      setShowProductForm(false);
      setEditingId(null);
      setForm(EMPTY_PRODUCT);
      await refresh();
    } catch (e) {
      setError(messageFrom(e, "Could not save product."));
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete("/admin/products/" + id);
      setNotice("Product deleted.");
      await refresh();
    } catch (e) {
      setError(messageFrom(e, "Could not delete product."));
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!categoryName.trim()) return setError("Enter a category name.");
    setSaving(true);
    try {
      await api.post("/admin/categories", {
        name: categoryName.trim(),
        description: categoryDescription.trim(),
        isActive: true,
        displayOrder: categories.length
      });
      setCategoryName("");
      setCategoryDescription("");
      setNotice("Category created successfully.");
      const result = await api.get("/admin/categories");
      setCategories(result.data);
    } catch (e) {
      setError(messageFrom(e, "Could not create category."));
    } finally {
      setSaving(false);
    }
  };

  const updateOrderStatus = async (id, orderStatus) => {
    setError("");
    try {
      await api.patch("/admin/orders/" + id + "/status", { orderStatus });
      setNotice("Order status updated.");
      const result = await api.get("/admin/orders");
      setOrders(result.data);
    } catch (e) {
      setError(messageFrom(e, "Could not update order status."));
    }
  };

  const visibleProducts = products.filter(product =>
    [product.name, product.category?.name].join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const money = value => "" + Number(value || 0).toLocaleString("en-IN");

  return (
    <section className="section admin-shell">
      <style>{`
        .admin-shell{max-width:1240px;margin:auto}
        .admin-top{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;flex-wrap:wrap;margin-bottom:26px}
        .admin-kicker{font-size:11px;letter-spacing:2px;font-weight:800;color:#a65d39}
        .admin-title{font-size:clamp(30px,5vw,48px);margin:8px 0}
        .admin-sub{color:#777;margin:0}
        .admin-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:24px 0}
        .admin-stat{padding:18px;border:1px solid #eadfd5;border-radius:18px;background:linear-gradient(145deg,#fffaf4,#fff);box-shadow:0 8px 24px #3b24100a}
        .admin-stat span{display:block;color:#806e60;font-size:12px;margin-bottom:9px}
        .admin-stat strong{font-size:26px;color:#30251f}
        .admin-tabs{display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid #eadfd5;margin:28px 0 20px;padding-bottom:12px}
        .admin-tabs button,.admin-btn{border:0;border-radius:999px;padding:11px 17px;font-weight:750;cursor:pointer}
        .admin-tabs button{background:#f4eee8;color:#5c4b3e}
        .admin-tabs button.active{background:#30251f;color:#fff}
        .admin-btn{background:#30251f;color:#fff}
        .admin-btn.secondary{background:#f2e8df;color:#30251f}
        .admin-btn.danger{background:#fff0ed;color:#b23d2d}
        .admin-toolbar{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:14px 0}
        .admin-search{min-width:220px;max-width:420px;flex:1;border:1px solid #e4d8cd;border-radius:12px;padding:12px 14px;background:#fff}
        .admin-table-wrap{overflow-x:auto;border:1px solid #eadfd5;border-radius:18px;background:#fff}
        .admin-table{width:100%;border-collapse:collapse;min-width:720px}
        .admin-table th,.admin-table td{padding:14px 16px;text-align:left;border-bottom:1px solid #f0e8e1;font-size:13px}
        .admin-table th{background:#fbf6f0;color:#806e60;font-size:11px;letter-spacing:1px;text-transform:uppercase}
        .admin-product{display:flex;align-items:center;gap:12px;min-width:190px}
        .admin-thumb{width:54px;height:54px;object-fit:cover;border-radius:12px;background:#f2e8df}
        .admin-thumb-placeholder{width:54px;height:54px;border-radius:12px;background:#f2e8df;display:grid;place-items:center;font-weight:800;color:#9a6547}
        .admin-muted{color:#8b7d72;font-size:12px}
        .admin-actions{display:flex;gap:7px;align-items:center}
        .admin-mini{border:0;border-radius:9px;padding:8px 10px;cursor:pointer;background:#f3ece5;color:#30251f;font-weight:700}
        .admin-mini.delete{background:#fff0ed;color:#b23d2d}
        .admin-panel{border:1px solid #eadfd5;border-radius:18px;padding:20px;background:#fff;margin:18px 0}
        .admin-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .admin-form label{display:flex;flex-direction:column;gap:7px;font-size:12px;font-weight:750;color:#655448}
        .admin-form input,.admin-form textarea,.admin-form select{width:100%;border:1px solid #e4d8cd;border-radius:10px;padding:11px 12px;background:#fff;color:#30251f;font:inherit}
        .admin-form textarea{min-height:90px;resize:vertical}
        .admin-checks{display:flex;gap:20px;flex-wrap:wrap;margin:16px 0}
        .admin-checks label{display:flex;align-items:center;gap:8px;font-weight:650}
        .admin-checks input{width:auto}
        .admin-alert{padding:12px 15px;border-radius:12px;margin:12px 0;font-size:13px}
        .admin-alert.error{background:#fff0ed;color:#a83224}
        .admin-alert.success{background:#edf8ef;color:#246b38}
        .admin-empty{padding:35px;text-align:center;color:#88796e}
        .admin-order{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;padding:17px;border:1px solid #eadfd5;border-radius:15px;margin:10px 0;background:#fff}
        .admin-order select{padding:9px;border:1px solid #e4d8cd;border-radius:9px;background:#fff}
        @media(max-width:650px){.admin-form-grid{grid-template-columns:1fr}.admin-panel{padding:14px}.admin-table th,.admin-table td{padding:11px}}
      `}</style>

      <div className="admin-top">
        <div>
          <p className="admin-kicker">FORING STORE MANAGEMENT</p>
          <h1 className="admin-title">Admin dashboard</h1>
          <p className="admin-sub">Manage products, categories and customer orders.</p>
        </div>
        <button className="admin-btn" onClick={refresh}> Refresh data</button>
      </div>

      {error && <div className="admin-alert error">{error}</div>}
      {notice && <div className="admin-alert success">{notice}</div>}

      <div className="admin-stats">
        {[
          ["Orders", stats?.orders],
          ["Products", stats?.products],
          ["Customers", stats?.customers],
          ["Pending orders", stats?.pending],
          ["Delivered revenue", money(stats?.revenue)]
        ].map(([label, value]) => (
          <div className="admin-stat" key={label}>
            <span>{label}</span>
            <strong>{value ?? "â€”"}</strong>
          </div>
        ))}
      </div>

      <div className="admin-tabs">
        {["products", "categories", "orders"].map(item => (
          <button key={item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); setError(""); }}>
            {item === "products" ? "Products" : item === "categories" ? "Categories" : "Orders"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-empty">Loading store management dataâ€¦</div>
      ) : (
        <>
          {tab === "products" && (
            <>
              <div className="admin-toolbar">
                <input className="admin-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products or categories" />
                <button className="admin-btn" onClick={openCreate}>Add product</button>
              </div>

              {showProductForm && (
                <div className="admin-panel">
                  <div className="admin-toolbar">
                    <h2>{editingId ? "Edit product" : "Add a new product"}</h2>
                    <button type="button" className="admin-btn secondary" onClick={() => setShowProductForm(false)}>Close</button>
                  </div>
                  <form className="admin-form" onSubmit={saveProduct}>
                    <div className="admin-form-grid">
                      <label>Product name *
                        <input value={form.name} onChange={e => updateForm("name", e.target.value)} required maxLength="120" />
                      </label>
                      

<label>
  Category *
  <select
    value={form.category}
    onChange={(e) => updateForm("category", e.target.value)}
    required
  >
    <option value="">Choose category</option>

    {categories.map((c) => (
      <option key={c._id} value={c._id}>
        {c.name}
      </option>
    ))}
  </select>
</label>


                      <label>Price () *
                        <input type="number" min="0" step="0.01" value={form.price} onChange={e => updateForm("price", e.target.value)} required />
                      </label>
                      <label>Discount price ()
                        <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={e => updateForm("discountPrice", e.target.value)} />
                      </label>
                      <label>Stock quantity *
                        <input type="number" min="0" step="1" value={form.stock} onChange={e => updateForm("stock", e.target.value)} required />
                      </label>
                      <label>Materials
                        <input value={form.materials} onChange={e => updateForm("materials", e.target.value)} placeholder="Example: Air-dry clay, acrylic paint" />
                      </label>
                      <label>Preparation time
                        <input value={form.preparationTime} onChange={e => updateForm("preparationTime", e.target.value)} placeholder="Example: 4 business days" />
                      </label>
                      <label>Product image URL(s)
                        <textarea value={form.images} onChange={e => updateForm("images", e.target.value)} placeholder={"Paste one image URL per line (or separate with commas)"} />
                      </label>
                    </div>
                    <label style={{display:"flex",flexDirection:"column",gap:7,marginTop:14}}>Description
                      <textarea value={form.description} onChange={e => updateForm("description", e.target.value)} placeholder="Describe the product" />
                    </label>
                    <div className="admin-checks">
                      <label><input type="checkbox" checked={form.isFeatured} onChange={e => updateForm("isFeatured", e.target.checked)} /> Featured product</label>
                      <label><input type="checkbox" checked={form.isActive} onChange={e => updateForm("isActive", e.target.checked)} /> Published / visible in shop</label>
                    </div>
                    <div className="admin-actions">
                      <button className="admin-btn" disabled={saving}>{saving ? "Savingâ€¦" : editingId ? "Save changes" : "Create product"}</button>
                      <button type="button" className="admin-btn secondary" onClick={() => setShowProductForm(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead>
                  <tbody>
                    {visibleProducts.map(p => (
                      <tr key={p._id}>
                        <td>
                          <div className="admin-product">
                            {p.images?.[0] ? <img className="admin-thumb" src={p.images[0]} alt={p.name} /> : <div className="admin-thumb-placeholder">{p.name?.slice(0,1)}</div>}
                            <div><strong>{p.name}</strong><div className="admin-muted">{p.category?.name || "Uncategorised"}</div></div>
                          </div>
                        </td>
                        <td><strong>{money(p.discountPrice ?? p.price)}</strong>{p.discountPrice != null && <div className="admin-muted"><s>{money(p.price)}</s></div>}</td>
                        <td>{p.stock ?? 0}</td>
                        <td>{p.isActive === false ? "Draft" : "Published"}{p.isFeatured ? " - Featured" : ""}</td>
                        <td><div className="admin-actions">
                          <button className="admin-mini" onClick={() => openEdit(p)}>Edit</button>
                          <button className="admin-mini delete" onClick={() => deleteProduct(p._id)}>Delete</button>
                        </div></td>
                      </tr>
                    ))}
                    {!visibleProducts.length && <tr><td colSpan="5"><div className="admin-empty">No products found. Add your first product.</div></td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "categories" && (
            <div className="admin-panel">
              <h2>Category management</h2>
              <form className="admin-form" onSubmit={addCategory}>
                <div className="admin-form-grid">
                  <label>New category name *
                    <input value={categoryName} onChange={e => setCategoryName(e.target.value)} placeholder="Example: Home Decor" required />
                  </label>
                  <label>Description
                    <input value={categoryDescription} onChange={e => setCategoryDescription(e.target.value)} placeholder="Short category description" />
                  </label>
                </div>
                <button className="admin-btn" style={{marginTop:14}} disabled={saving}>{saving ? "Savingâ€¦" : "Create category"}</button>
              </form>
              <div className="admin-table-wrap" style={{marginTop:20}}>
                <table className="admin-table">
                  <thead><tr><th>Category</th><th>Slug</th><th>Status</th></tr></thead>
                  <tbody>
                    {categories.map(c => <tr key={c._id}><td><strong>{c.name}</strong></td><td>{c.slug}</td><td>{c.isActive === false ? "Inactive" : "Active"}</td></tr>)}
                    {!categories.length && <tr><td colSpan="3"><div className="admin-empty">No categories created yet.</div></td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="admin-muted">Your current backend exposes category creation and listing. Category editing/deletion requires additional backend routes.</p>
            </div>
          )}

          {tab === "orders" && (
            <div>
              {!orders.length && <div className="admin-empty">No orders yet.</div>}
              {orders.map(o => (
                <div className="admin-order" key={o._id}>
                  <div>
                    <strong>{o.shippingAddress?.name || "Customer"} Â· {o.shippingAddress?.phone || "No phone"}</strong>
                    <p className="admin-muted">{o.items?.map(i => `${i.productName} — ${i.quantity}`).join(", ")}</p>
                    <small>{o.shippingAddress?.address}, {o.shippingAddress?.city} - {o.shippingAddress?.pincode}</small>
                    <p className="admin-muted">Order #{o._id.slice(-7).toUpperCase()} Â· COD</p>
                  </div>
                  <div>
                    <strong>{money(o.totalAmount)}</strong>
                    <p><select value={o.orderStatus} onChange={e => updateOrderStatus(o._id, e.target.value)}>
                      {["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
function Custom(){const [sent,setSent]=useState(false);return <section className="section narrow"><p className="eyebrow">MADE JUST FOR YOU</p><h1 className="page-title">A little something personal.</h1><p>Tell us what you have in mind. We'll get back to you to discuss the design, price and timeline.</p>{sent?<div className="success">Thank you. Your request has been prepared. Please email it to hello@foring.in to complete submission.</div>:<form className="form" onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Your name<input required/></label><label>Email or phone<input required/></label><label>What would you like made?<textarea required rows="5"/></label><label>Preferred budget ()<input type="number" min="0"/></label><button className="btn full">SEND CUSTOM REQUEST</button></form>}</section>}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
