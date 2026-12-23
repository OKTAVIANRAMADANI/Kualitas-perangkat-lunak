"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Coffee, Search, Bell, ShoppingBag, Receipt, User, Plus, Minus,
  Trash2, X, MapPin, Navigation, Upload, CheckCircle2, LogOut,
  LogIn, Monitor, ArrowRight, MessageCircle, Sparkles, RotateCcw
} from 'lucide-react';
import Swal from 'sweetalert2';

const getApiBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined') return `http://${window.location.hostname}:5000`;
  return 'https://kualitas-perangkat-lunak-production.up.railway.app';
};

const DEFAULT_COFFEE_IMAGES = [
  "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1611162458324-aae1eb4129a4?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1579888944111-c917bfd3ebbe?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1461023058943-0708e5bc3a2d?q=80&w=800&auto=format&fit=crop"
];

const FALLBACK_PRODUCTS = [
  { _id: '1', nama: 'Kopi Arabika Gombengsari (250g)', kategori: 'Kopi Biji/Bubuk', harga: 45000, jumlah_stok: 50, deskripsi: 'Aroma bunga melati dengan keasaman segar khas pegunungan Banyuwangi.', img: DEFAULT_COFFEE_IMAGES[0] },
  { _id: '2', nama: 'Kopi Robusta Special (250g)', kategori: 'Kopi Biji/Bubuk', harga: 35000, jumlah_stok: 80, deskripsi: 'Aroma dark chocolate & nutty, body tebal pas buat mood booster.', img: DEFAULT_COFFEE_IMAGES[1] },
  { _id: '3', nama: 'Kopi Luwak Liar (100g)', kategori: 'Kopi Premium', harga: 150000, jumlah_stok: 20, deskripsi: 'Sensasi kopi paling eksklusif dan paling halus khas lereng Gombengsari.', img: DEFAULT_COFFEE_IMAGES[2] },
  { _id: '4', nama: 'Espresso Blend House (500g)', kategori: 'Kopi Biji/Bubuk', harga: 75000, jumlah_stok: 40, deskripsi: 'Blend Arabika & Robusta pilihan untuk crema emas yang kental.', img: DEFAULT_COFFEE_IMAGES[3] },
  { _id: '5', nama: 'Kopi Susu Aren (Botol 1L)', kategori: 'Minuman Siap Saji', harga: 65000, jumlah_stok: 30, deskripsi: 'Kombinasi espresso mantap, susu creamy, dan gula aren asli Banyuwangi.', img: DEFAULT_COFFEE_IMAGES[4] },
  { _id: '6', nama: 'Cold Brew Signature (250ml)', kategori: 'Minuman Siap Saji', harga: 25000, jumlah_stok: 25, deskripsi: 'Kopi ekstraksi dingin 18 jam. Smooth, refreshing, no bitterness.', img: DEFAULT_COFFEE_IMAGES[5] },
];

export default function MobileBrewSpaceView({ onSwitchToDesktop }) {
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'menu' | 'pesanan' | 'akun'
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua Produk');
  const [cart, setCart] = useState([]);

  // User & Alamat
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [kecamatan, setKecamatan] = useState('Kalipuro');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [myOrders, setMyOrders] = useState([]);

  // Drawer & Modal Checkout/Pembayaran (disamakan dengan versi web)
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'QRIS'
  const [deliveryMethod, setDeliveryMethod] = useState('Kirim dari kedai'); // 'Kirim dari kedai' | 'Ambil di kedai'
  const [amountPaid, setAmountPaid] = useState('');
  const [deliveryError, setDeliveryError] = useState('');
  const [buktiPembayaran, setBuktiPembayaran] = useState('');
  const [buktiFile, setBuktiFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);

  // Auth Modal & Login/Register States (Wajib Login sebelum pesan)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [pendingProduct, setPendingProduct] = useState(null);

  // Address Management States (sama dengan /pelanggan/akun versi mobile)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addrForm, setAddrForm] = useState({
    name: '',
    phone: '',
    province_city_district: '',
    street_details: '',
    other_details: '',
    label: 'Rumah',
    is_default: false,
    lat: -8.2191,
    lng: 114.3691
  });
  const [isSavingAddr, setIsSavingAddr] = useState(false);
  const [isDetectingLoc, setIsDetectingLoc] = useState(false);
  const [streetSuggestions, setStreetSuggestions] = useState([]);
  const [showStreetSuggestions, setShowStreetSuggestions] = useState(false);

  useEffect(() => {
    let mounted = true;
    const apiBase = getApiBaseUrl();

    const loadInitial = async () => {
      await Promise.resolve();
      if (!mounted) return;

      const savedUser = localStorage.getItem('kopiGombeng_chatName') || '';
      const savedPhone = localStorage.getItem('kopiGombeng_userPhone') || '';
      if (savedUser) setCustomerName(savedUser);
      if (savedPhone) setCustomerPhone(savedPhone);

      try {
        const res = await axios.get(`${apiBase}/api/products`);
        if (mounted && Array.isArray(res.data) && res.data.length > 0) {
          setProducts(res.data);
        }
      } catch {
        if (mounted) setProducts(FALLBACK_PRODUCTS);
      }

      if (savedUser) {
        try {
          const cachedAddrs = JSON.parse(localStorage.getItem(`kopiGombeng_addresses_${savedUser}`) || '[]');
          if (mounted && Array.isArray(cachedAddrs) && cachedAddrs.length > 0) {
            setSavedAddresses(cachedAddrs);
            const def = cachedAddrs.find(a => a.is_default) || cachedAddrs[0];
            if (def) {
              setAddress(`${def.street_details}${def.other_details ? ` (${def.other_details})` : ''}`);
              if (def.phone) setCustomerPhone(def.phone);
            }
          }
        } catch {
          // Abaikan cache korup
        }

        try {
          const addrRes = await axios.get(`${apiBase}/api/addresses/${encodeURIComponent(savedUser)}`);
          if (mounted && Array.isArray(addrRes.data)) {
            setSavedAddresses(addrRes.data);
            localStorage.setItem(`kopiGombeng_addresses_${savedUser}`, JSON.stringify(addrRes.data));
            const def = addrRes.data.find(a => a.is_default) || addrRes.data[0];
            if (def) {
              setAddress(`${def.street_details}${def.other_details ? ` (${def.other_details})` : ''}`);
              if (def.phone) setCustomerPhone(def.phone);
            }
          }
        } catch {
          // Abaikan jika backend belum aktif
        }

        try {
          const ordRes = await axios.get(`${apiBase}/api/orders/track/${encodeURIComponent(savedUser)}`);
          if (mounted && Array.isArray(ordRes.data)) {
            setMyOrders(ordRes.data);
          }
        } catch {
          // Abaikan jika backend belum aktif
        }
      }
    };

    loadInitial();
    return () => { mounted = false; };
  }, []);

  const dynamicCategories = ['Semua Produk', ...new Set(products.map(p => p.kategori).filter(Boolean))];
  const filteredProducts = products.filter(p => {
    const matchSearch = (p.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.deskripsi || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = activeCategory === 'Semua Produk' || p.kategori === activeCategory;
    return matchSearch && matchCat;
  });

  const cartTotal = cart.reduce((sum, item) => sum + (Number(item.harga) * item.jumlah), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.jumlah, 0);
  const hasPremiumItem = cart.some(item =>
    (item.kategori || '').toLowerCase().includes('paket') ||
    (item.kategori || '').toLowerCase().includes('premium') ||
    (item.nama || '').toLowerCase().includes('luwak')
  );

  const pushItemToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === product._id);
      if (existing) {
        return prev.map(i => i._id === product._id ? { ...i, jumlah: i.jumlah + 1 } : i);
      }
      return [...prev, { ...product, jumlah: 1 }];
    });

    Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1400,
      timerProgressBar: true
    }).fire({
      icon: 'success',
      title: `+1 ${product.nama}`
    });
  };

  const requireAuthThen = (actionCallback, productToQueue = null) => {
    const activeUser = localStorage.getItem('kopiGombeng_chatName');
    if (!activeUser) {
      if (productToQueue) setPendingProduct(productToQueue);
      Swal.fire({
        title: '🔒 WAJIB LOGIN DULU!',
        text: 'Untuk melakukan pemesanan, Anda harus login atau daftar akun terlebih dahulu.',
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#FF5C00',
        cancelButtonColor: '#1C120C',
        confirmButtonText: '⚡ MASUK / DAFTAR AKUN',
        cancelButtonText: 'LIHAT MENU DULU',
        background: '#F4F0EA'
      }).then((result) => {
        if (result.isConfirmed) {
          setAuthError('');
          setAuthTab('login');
          setIsAuthModalOpen(true);
        } else {
          setPendingProduct(null);
        }
      });
      return false;
    }
    actionCallback();
    return true;
  };

  const addToCart = (product) => {
    requireAuthThen(() => pushItemToCart(product), product);
  };

  const handleBuyAgain = (ord) => {
    requireAuthThen(async () => {
      let items = [];
      try {
        items = typeof ord.pesanan === 'string' ? JSON.parse(ord.pesanan) : (Array.isArray(ord.pesanan) ? ord.pesanan : []);
      } catch (e) {
        items = [];
      }
      if (!Array.isArray(items) || items.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Item Tidak Ditemukan',
          text: 'Detail item pesanan ini tidak tersedia.',
          confirmButtonColor: '#1C120C'
        });
        return;
      }

      // Ambil daftar produk terbaru dari server agar harga selalu paling update
      let latestProducts = products;
      try {
        const res = await axios.get(`${getApiBaseUrl()}/api/products`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          latestProducts = res.data;
          setProducts(res.data);
        }
      } catch {
        // Fallback ke state products yang ada jika server gagal dijangkau
      }

      const priceChanges = [];
      const restored = items.map((item, idx) => {
        const itemName = (item.nama || '').trim().toLowerCase();
        const matched = latestProducts.find(p =>
          (item._id && String(p._id) === String(item._id)) ||
          (item.id && (String(p._id) === String(item.id) || String(p.id) === String(item.id))) ||
          (itemName && p.nama && p.nama.trim().toLowerCase() === itemName)
        );
        if (matched) {
          const oldPrice = Number(item.harga || 0);
          const latestPrice = Number(matched.harga || 0);
          if (oldPrice > 0 && latestPrice !== oldPrice) {
            priceChanges.push(`${matched.nama}: Rp ${oldPrice.toLocaleString('id-ID')} → Rp ${latestPrice.toLocaleString('id-ID')}`);
          }
          return { ...matched, harga: latestPrice, jumlah: item.jumlah || 1 };
        }
        return {
          _id: item._id || item.id || `reorder-${idx}`,
          nama: item.nama || 'Produk Kopi',
          harga: Number(item.harga || 0),
          jumlah: item.jumlah || 1,
          jumlah_stok: item.jumlah_stok || 99,
          img: item.img || DEFAULT_COFFEE_IMAGES[0]
        };
      });
      setCart(restored);
      setIsCartOpen(true);
      if (priceChanges.length > 0) {
        Swal.fire({
          icon: 'info',
          title: 'Harga Diperbarui',
          html: `<p style="font-size:13px;margin-bottom:8px;">Beberapa produk telah mengikuti harga terbaru:</p><ul style="text-align:left;font-size:12px;font-weight:700;padding-left:16px;">${priceChanges.map(c => `<li style="margin-bottom:4px;">${c}</li>`).join('')}</ul>`,
          confirmButtonColor: '#FF5C00',
          confirmButtonText: 'Mengerti'
        });
      } else {
        Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 1800,
          timerProgressBar: true
        }).fire({
          icon: 'success',
          title: `${restored.length} item siap dipesan lagi!`
        });
      }
    });
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item._id === id) {
        const next = item.jumlah + delta;
        return next > 0 ? { ...item, jumlah: next } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const openPaymentStep = () => {
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Lengkapi Data Pemesan',
        text: 'Isi Nama Pemesan dan No. WhatsApp terlebih dahulu.',
        confirmButtonColor: '#1C120C'
      });
      return;
    }
    if (deliveryMethod === 'Kirim dari kedai' && !address.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Alamat Belum Diisi',
        text: 'Isi alamat pengiriman atau pilih opsi Ambil di kedai.',
        confirmButtonColor: '#1C120C'
      });
      return;
    }
    setDeliveryError('');
    setIsCartOpen(false);
    setIsPaymentModalOpen(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);

    const apiBase = getApiBaseUrl();
    const isFarArea = ['Klatak', 'Bulusan', 'Ketapang', 'Luar Kalipuro'].includes(kecamatan);
    const formattedAddress = deliveryMethod === 'Ambil di kedai'
      ? 'Ambil Langsung di Kedai Kopi Gombengsari'
      : isFarArea
        ? `${address} (Luar Area Kedai - ${kecamatan})`
        : `${address} (Dekat Kedai - Desa/Kel. ${kecamatan}, Kec. Kalipuro)`;

    try {
      let buktiUrl = '';
      if (buktiFile && paymentMethod !== 'COD') {
        const formData = new FormData();
        formData.append('bukti', buktiFile);
        try {
          const uploadRes = await axios.post(`${apiBase}/api/orders/upload-bukti`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          buktiUrl = uploadRes.data.url;
        } catch {
          buktiUrl = buktiPembayaran;
        }
      }

      const simplifiedCart = cart.map(({ img, ...rest }) => rest);
      const orderPayload = {
        nama_pelanggan: customerName.trim(),
        no_wa: customerPhone.trim(),
        alamat: formattedAddress,
        pesanan: JSON.stringify(simplifiedCart),
        total_harga: cartTotal,
        metode_pembayaran: paymentMethod,
        metode_pengiriman: deliveryMethod,
        bukti_pembayaran: buktiUrl || null
      };

      let createdId = `LOCAL-${Date.now().toString().slice(-4)}`;
      try {
        const res = await axios.post(`${apiBase}/api/orders`, orderPayload);
        if (res.data?.id) createdId = res.data.id;
      } catch (apiErr) {
        if (apiErr.response) {
          throw new Error(apiErr.response.data?.message || 'Gagal mengirim pesanan ke server.');
        }
      }

      localStorage.setItem('kopiGombeng_chatName', customerName.trim());
      localStorage.setItem('kopiGombeng_userPhone', customerPhone.trim());

      setMyOrders(prev => [{
        id: createdId,
        ...orderPayload,
        status: 'Pending',
        created_at: new Date().toISOString()
      }, ...prev]);

      const waAdmin = "6282338975768";
      const waText = `Halo Admin, ada pesanan baru!\n\nNama: ${customerName}\nNo WA: ${customerPhone}\nAlamat: ${formattedAddress}\nMetode Pembayaran: ${paymentMethod}\nMetode Pengiriman: ${deliveryMethod}\nTotal: Rp ${cartTotal.toLocaleString('id-ID')}\n\nMohon segera diproses ya!`;
      window.open(`https://wa.me/${waAdmin}?text=${encodeURIComponent(waText)}`, '_blank');

      setIsPaymentModalOpen(false);
      setCart([]);
      setBuktiPembayaran('');
      setBuktiFile(null);
      setAmountPaid('');
      setIsOrderSuccess(true);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Checkout',
        text: err.message,
        confirmButtonColor: '#1C120C'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const syncUserOrdersAndAddresses = async (uname) => {
    const apiBase = getApiBaseUrl();
    try {
      const addrRes = await axios.get(`${apiBase}/api/addresses/${encodeURIComponent(uname)}`);
      if (Array.isArray(addrRes.data)) {
        setSavedAddresses(addrRes.data);
        localStorage.setItem(`kopiGombeng_addresses_${uname}`, JSON.stringify(addrRes.data));
        const def = addrRes.data.find(a => a.is_default) || addrRes.data[0];
        if (def) {
          setAddress(`${def.street_details}${def.other_details ? ` (${def.other_details})` : ''}`);
          if (def.phone) setCustomerPhone(def.phone);
        }
      }
    } catch {
      // Abaikan jika backend belum aktif
    }
    try {
      const ordRes = await axios.get(`${apiBase}/api/orders/track/${encodeURIComponent(uname)}`);
      if (Array.isArray(ordRes.data)) setMyOrders(ordRes.data);
    } catch {
      // Abaikan jika backend belum aktif
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setAuthError('Harap isi email dan password!');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await axios.post(`${getApiBaseUrl()}/api/users/login`, {
        email: loginEmail.trim(),
        password: loginPassword
      });
      const loggedUsername = res.data.username;
      const loggedPhone = res.data.phone || '';
      localStorage.setItem('kopiGombeng_chatName', loggedUsername);
      if (loggedPhone) localStorage.setItem('kopiGombeng_userPhone', loggedPhone);
      setCustomerName(loggedUsername);
      if (loggedPhone) setCustomerPhone(loggedPhone);
      setIsAuthModalOpen(false);
      setLoginPassword('');
      await syncUserOrdersAndAddresses(loggedUsername);

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `Selamat datang, ${loggedUsername}!`,
        showConfirmButton: false,
        timer: 1800
      });

      if (pendingProduct) {
        pushItemToCart(pendingProduct);
        setPendingProduct(null);
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || err.response?.data?.message || 'Email atau password tidak sesuai!');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPhone.trim() || !regEmail.trim() || !regPassword) {
      setAuthError('Harap lengkapi semua kolom pendaftaran!');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await axios.post(`${getApiBaseUrl()}/api/users/register`, {
        username: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
        phone: regPhone.trim()
      });
      const newUsername = res.data.username || regUsername.trim();
      localStorage.setItem('kopiGombeng_chatName', newUsername);
      localStorage.setItem('kopiGombeng_userPhone', regPhone.trim());
      setCustomerName(newUsername);
      setCustomerPhone(regPhone.trim());
      setIsAuthModalOpen(false);
      setRegPassword('');
      await syncUserOrdersAndAddresses(newUsername);

      Swal.fire({
        icon: 'success',
        title: 'AKUN BERHASIL DIBUAT!',
        text: `Selamat bergabung ${newUsername}, silakan lanjutkan pemesanan Anda.`,
        confirmButtonColor: '#FF5C00'
      });

      if (pendingProduct) {
        pushItemToCart(pendingProduct);
        setPendingProduct(null);
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || err.response?.data?.message || 'Gagal mendaftar! Email/username mungkin sudah dipakai.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kopiGombeng_chatName');
    localStorage.removeItem('kopiGombeng_userPhone');
    setCustomerName('');
    setCustomerPhone('');
    setSavedAddresses([]);
    setMyOrders([]);
    setCart([]);
  };

  const openAddressModal = (addr = null) => {
    setEditingAddress(addr);
    setStreetSuggestions([]);
    setShowStreetSuggestions(false);
    setAddrForm({
      name: addr ? addr.name : customerName || '',
      phone: addr ? addr.phone : customerPhone || '',
      province_city_district: addr ? addr.province_city_district : 'Jawa Timur, Banyuwangi, Kalipuro',
      street_details: addr ? addr.street_details : '',
      other_details: addr ? addr.other_details || '' : '',
      label: addr ? addr.label || 'Rumah' : 'Rumah',
      is_default: addr ? Boolean(addr.is_default) : savedAddresses.length === 0,
      lat: addr?.lat || -8.2191,
      lng: addr?.lng || 114.3691
    });
    setIsAddressModalOpen(true);
  };

  const handleStreetAutocomplete = async (query) => {
    setAddrForm(prev => ({ ...prev, street_details: query }));
    if (query.trim().length < 3) {
      setStreetSuggestions([]);
      setShowStreetSuggestions(false);
      return;
    }
    try {
      const res = await axios.get(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`);
      const items = (res.data?.features || [])
        .filter(f => f.properties?.country === 'Indonesia' || f.properties?.state)
        .map((f, idx) => {
          const p = f.properties;
          const main = p.name || p.street || 'Lokasi';
          const state = (p.state || '').toUpperCase();
          const city = (p.city || p.county || p.town || '').toUpperCase();
          const district = (p.district || p.suburb || '').toUpperCase();
          return {
            id: `${idx}-${main}`,
            main,
            sub: [p.street, p.district || p.suburb, p.city || p.county].filter(Boolean).join(', '),
            region: [state, city, district].filter(Boolean).join(', '),
            lat: f.geometry?.coordinates?.[1] || -8.2191,
            lng: f.geometry?.coordinates?.[0] || 114.3691
          };
        });
      setStreetSuggestions(items);
      setShowStreetSuggestions(items.length > 0);
    } catch {
      setShowStreetSuggestions(false);
    }
  };

  const handleDetectCurrentLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire({ icon: 'error', title: 'Browser tidak mendukung GPS', confirmButtonColor: '#1C120C' });
      return;
    }
    setIsDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setAddrForm(prev => ({ ...prev, lat: latitude, lng: longitude }));
        try {
          const resp = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
          const a = resp.data?.address;
          if (a) {
            const region = [a.state || a.region, a.city || a.town || a.county, a.suburb || a.municipality, a.postcode].filter(Boolean).join(', ');
            setAddrForm(prev => ({
              ...prev,
              province_city_district: region || prev.province_city_district,
              street_details: resp.data.display_name?.split(',').slice(0, 3).join(', ') || prev.street_details
            }));
          }
        } catch {
          // Koordinat tetap tersimpan meski reverse geocode gagal
        } finally {
          setIsDetectingLoc(false);
        }
      },
      () => {
        setIsDetectingLoc(false);
        Swal.fire({ icon: 'warning', title: 'Izin lokasi belum aktif', confirmButtonColor: '#1C120C' });
      }
    );
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!customerName || isSavingAddr) return;
    setIsSavingAddr(true);
    const apiBase = getApiBaseUrl();
    const payload = { ...addrForm, username: customerName };
    try {
      if (editingAddress?.id) {
        await axios.put(`${apiBase}/api/addresses/${editingAddress.id}`, payload);
      } else {
        await axios.post(`${apiBase}/api/addresses`, payload);
      }
      await syncUserOrdersAndAddresses(customerName);
      setIsAddressModalOpen(false);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: editingAddress ? 'Alamat diperbarui!' : 'Alamat baru ditambahkan!',
        showConfirmButton: false,
        timer: 1500
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Gagal menyimpan alamat', text: err.response?.data?.message || err.message, confirmButtonColor: '#1C120C' });
    } finally {
      setIsSavingAddr(false);
    }
  };

  const handleSetDefaultAddress = async (id) => {
    if (!customerName) return;
    try {
      await axios.patch(`${getApiBaseUrl()}/api/addresses/${id}/default`, { username: customerName });
      await syncUserOrdersAndAddresses(customerName);
    } catch {
      // Abaikan jika gagal
    }
  };

  const handleDeleteAddress = async (id) => {
    const confirm = await Swal.fire({
      title: 'Hapus Alamat?',
      text: 'Alamat yang dihapus tidak bisa dikembalikan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5C00',
      cancelButtonColor: '#1C120C',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal'
    });
    if (!confirm.isConfirmed) return;
    try {
      await axios.delete(`${getApiBaseUrl()}/api/addresses/${id}`);
      await syncUserOrdersAndAddresses(customerName);
    } catch {
      // Abaikan jika gagal
    }
  };

  // Layar sukses pembayaran (sama dengan versi web)
  if (isOrderSuccess) {
    return (
      <div className="min-h-screen w-full bg-[#F4F0EA] flex items-center justify-center p-5 text-[#1C120C]">
        <div className="bg-[#C9E265] border-4 border-[#1C120C] p-7 rounded-[32px] shadow-[8px_10px_0_#1C120C] w-full max-w-md text-center space-y-5">
          <div className="w-16 h-16 mx-auto bg-white rounded-full border-4 border-[#1C120C] flex items-center justify-center shadow-[4px_4px_0_#1C120C]">
            <CheckCircle2 size={32} className="text-[#FF5C00]" strokeWidth={3} />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight">Order Masuk, Gas!</h2>
          <p className="text-sm font-bold text-[#1C120C]/80">
            Pesanan kopi Gombengsari Anda sedang diproses kedai. Pantau statusnya di tab Pesanan.
          </p>
          <div className="flex flex-col gap-3 pt-2">
            <button
              onClick={() => { setIsOrderSuccess(false); setActiveTab('pesanan'); }}
              className="w-full py-3.5 bg-[#1C120C] text-white rounded-full font-black text-xs uppercase tracking-widest border-2 border-[#1C120C] shadow-[4px_4px_0_#FF5C00]"
            >
              Lacak Pesanan Sekarang
            </button>
            <button
              onClick={() => { setIsOrderSuccess(false); setActiveTab('home'); }}
              className="w-full py-3 bg-white text-[#1C120C] rounded-full font-black text-xs uppercase tracking-widest border-2 border-[#1C120C]"
            >
              Kembali ke Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F0EA] text-[#1C120C] font-sans antialiased selection:bg-[#FF5C00] selection:text-white pb-24">

      {/* HEADER MOBILE (Gaya Neo-Brutalist Gombeng Coffee seperti Web) */}
      <header className="sticky top-0 z-40 px-4 pt-3 pb-2 bg-[#F4F0EA]/90 backdrop-blur-md">
        <div className="max-w-md mx-auto rounded-full border-[3px] border-[#1C120C] bg-[#F4F0EA] shadow-[4px_4px_0_#1C120C] px-4 py-2 flex items-center justify-between">
          <div onClick={() => setActiveTab('home')} className="flex items-center gap-2 cursor-pointer">
            <span className="bg-[#FF5C00] text-white px-2.5 py-0.5 rounded-full text-xs font-black border-2 border-[#1C120C] uppercase">
              GOMBENG
            </span>
            <span className="font-black text-sm tracking-tight uppercase">COFFEE</span>
          </div>

          <div className="flex items-center gap-2">
            {onSwitchToDesktop && (
              <button
                onClick={onSwitchToDesktop}
                className="hidden md:flex items-center gap-1 text-[11px] font-black uppercase px-2.5 py-1 rounded-full bg-white border-2 border-[#1C120C]"
              >
                <Monitor size={12} /> Web
              </button>
            )}
            <button
              onClick={() => setActiveTab('pesanan')}
              className="w-9 h-9 rounded-full bg-white border-2 border-[#1C120C] flex items-center justify-center shadow-[2px_2px_0_#1C120C] relative"
              aria-label="Notifikasi Pesanan"
            >
              <Bell size={16} strokeWidth={2.5} />
              {myOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF5C00] rounded-full border-2 border-[#1C120C]" />
              )}
            </button>
            <button
              onClick={() => requireAuthThen(() => setIsCartOpen(true))}
              className="w-9 h-9 rounded-full bg-[#1C120C] text-white border-2 border-[#1C120C] flex items-center justify-center shadow-[2px_2px_0_#FF5C00] relative"
              aria-label="Keranjang"
            >
              <ShoppingBag size={16} strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C9E265] text-[#1C120C] text-[10px] font-black flex items-center justify-center border-2 border-[#1C120C]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* KONTEN UTAMA MOBILE */}
      <main className="max-w-md mx-auto px-4 pt-3 space-y-5">

        {/* TAB 1: HOME (Halaman Pertama sesuai versi Web Gombeng Coffee) */}
        {activeTab === 'home' && (
          <div className="space-y-5">
            {/* Hero Banner */}
            <section className="bg-white rounded-[28px] border-[3px] border-[#1C120C] shadow-[6px_6px_0_#1C120C] p-5 relative overflow-hidden">
              <div className="inline-block px-3.5 py-1 rounded-full border-2 border-[#1C120C] font-black text-[10px] uppercase tracking-widest bg-[#C9E265] text-[#1C120C] shadow-[2px_2px_0_#1C120C] mb-3">
                🔥 100% LOKAL, 100% HYPE
              </div>
              <h1 className="text-3xl font-black leading-[0.98] tracking-tighter uppercase">
                BUKAN KOPI{' '}
                <span className="font-serif italic lowercase text-[#FF5C00] underline decoration-[#C9E265] decoration-4">
                  biasa.
                </span>
              </h1>
              <p className="text-xs font-bold text-[#1C120C]/75 mt-3 border-l-4 border-[#FF5C00] pl-3 leading-relaxed">
                Dari Banyuwangi untuk Generasi Kini. Nikmati sensasi kopi Gombengsari yang bold, fresh, dan pastinya hits different.
              </p>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  onClick={() => setActiveTab('menu')}
                  className="flex-1 bg-[#1C120C] text-[#F4F0EA] py-3 px-4 rounded-full font-black text-xs uppercase tracking-wider border-2 border-[#1C120C] shadow-[3px_3px_0_#FF5C00] flex items-center justify-center gap-2 active:translate-y-0.5"
                >
                  <span>Pesan Sekarang</span>
                  <ArrowRight size={14} strokeWidth={3} />
                </button>
                <button
                  onClick={() => setActiveTab('pesanan')}
                  className="bg-[#C9E265] text-[#1C120C] py-3 px-4 rounded-full font-black text-xs uppercase border-2 border-[#1C120C] shadow-[3px_3px_0_#1C120C] active:translate-y-0.5"
                >
                  Lacak
                </button>
              </div>
            </section>

            {/* Quick Info Bar */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#C9E265] rounded-2xl border-[3px] border-[#1C120C] p-3.5 shadow-[4px_4px_0_#1C120C]">
                <div className="text-[10px] font-black uppercase tracking-wider opacity-75">Menu Ready</div>
                <div className="text-xl font-black mt-0.5">{products.length} Varian</div>
              </div>
              <div className="bg-[#FF5C00] text-white rounded-2xl border-[3px] border-[#1C120C] p-3.5 shadow-[4px_4px_0_#1C120C]">
                <div className="text-[10px] font-black uppercase tracking-wider opacity-90">Pembayaran</div>
                <div className="text-xl font-black mt-0.5">COD & QRIS</div>
              </div>
            </div>

            {/* Search Cepat */}
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1C120C]" strokeWidth={2.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kopi Gombengsari..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border-[3px] border-[#1C120C] text-xs font-bold shadow-[3px_3px_0_#1C120C] focus:outline-none"
              />
            </div>

            {/* Kategori Pill */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {dynamicCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-[11px] font-black uppercase whitespace-nowrap border-2 border-[#1C120C] transition-all ${activeCategory === cat
                      ? 'bg-[#1C120C] text-[#C9E265] shadow-[2px_2px_0_#FF5C00]'
                      : 'bg-white text-[#1C120C]'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid Produk Pilihan (2 kolom mobile) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black uppercase tracking-tight flex items-center gap-1.5">
                  <Sparkles size={16} className="text-[#FF5C00]" /> Menu Andalan
                </h2>
                <button
                  onClick={() => setActiveTab('menu')}
                  className="text-[11px] font-black uppercase text-[#FF5C00] underline"
                >
                  Lihat Semua
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {filteredProducts.slice(0, 6).map((item, idx) => (
                  <div
                    key={item._id || idx}
                    className="bg-white rounded-[22px] border-[3px] border-[#1C120C] p-2.5 shadow-[4px_4px_0_#1C120C] flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden border-2 border-[#1C120C] bg-[#F4F0EA] mb-2">
                        <img
                          src={item.img || DEFAULT_COFFEE_IMAGES[idx % DEFAULT_COFFEE_IMAGES.length]}
                          alt={item.nama}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h3 className="font-black text-xs leading-tight line-clamp-2">{item.nama}</h3>
                      <p className="text-[10px] font-bold text-[#1C120C]/65 mt-1 line-clamp-2">{item.deskripsi}</p>
                    </div>
                    <div className="mt-2.5 pt-2 border-t-2 border-[#F4F0EA] flex items-center justify-between gap-1">
                      <span className="text-xs font-black">Rp {Number(item.harga).toLocaleString('id-ID')}</span>
                      <button
                        onClick={() => addToCart(item)}
                        className="bg-[#1C120C] hover:bg-[#FF5C00] text-white text-[10px] font-black px-2.5 py-1.5 rounded-full flex items-center gap-1"
                      >
                        <Plus size={11} strokeWidth={3} /> Beli
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MENU & PEMESANAN LENGKAP */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            <div className="bg-[#C9E265] rounded-[24px] border-[3px] border-[#1C120C] p-4 shadow-[4px_4px_0_#1C120C] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight">Katalog Kedai</h2>
                <p className="text-[11px] font-bold opacity-80">Pilih kopi & lanjut ke pembayaran COD / QRIS</p>
              </div>
              <Coffee size={24} strokeWidth={2.5} />
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1C120C]" strokeWidth={2.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk kopi..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border-[3px] border-[#1C120C] text-xs font-bold shadow-[3px_3px_0_#1C120C] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {dynamicCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-[11px] font-black uppercase whitespace-nowrap border-2 border-[#1C120C] ${activeCategory === cat
                      ? 'bg-[#FF5C00] text-white shadow-[2px_2px_0_#1C120C]'
                      : 'bg-white text-[#1C120C]'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border-[3px] border-[#1C120C] p-6 text-center text-xs font-bold">
                  Produk tidak ditemukan.
                </div>
              ) : (
                filteredProducts.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    className="bg-white rounded-2xl border-[3px] border-[#1C120C] p-3 shadow-[4px_4px_0_#1C120C] flex items-center gap-3"
                  >
                    <img
                      src={item.img || DEFAULT_COFFEE_IMAGES[idx % DEFAULT_COFFEE_IMAGES.length]}
                      alt={item.nama}
                      className="w-16 h-16 rounded-xl object-cover border-2 border-[#1C120C] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-black truncate">{item.nama}</h3>
                      <p className="text-[10px] font-bold text-[#1C120C]/65 line-clamp-1 mt-0.5">{item.deskripsi}</p>
                      <div className="text-xs font-black text-[#FF5C00] mt-1">
                        Rp {Number(item.harga).toLocaleString('id-ID')}
                      </div>
                    </div>
                    <button
                      onClick={() => addToCart(item)}
                      className="bg-[#1C120C] hover:bg-[#FF5C00] text-white text-[11px] font-black px-3 py-2 rounded-full flex items-center gap-1 shrink-0"
                    >
                      <Plus size={12} strokeWidth={3} /> Tambah
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PESANAN & TRACKING */}
        {activeTab === 'pesanan' && (
          <div className="space-y-4">
            <div className="bg-[#1C120C] text-white rounded-[24px] border-[3px] border-[#1C120C] p-4 shadow-[5px_5px_0_#FF5C00]">
              <h2 className="text-lg font-black uppercase tracking-tight text-[#C9E265]">Lacak Pesanan</h2>
              <p className="text-[11px] font-bold text-white/75 mt-0.5">
                {customerName ? `Riwayat pesanan atas nama ${customerName}` : 'Login di tab Akun untuk melacak pesanan Anda'}
              </p>
            </div>

            {myOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border-[3px] border-[#1C120C] p-6 text-center space-y-3 shadow-[4px_4px_0_#1C120C]">
                <p className="text-xs font-bold text-[#1C120C]/70">Belum ada pesanan tercatat.</p>
                <button
                  onClick={() => setActiveTab('menu')}
                  className="px-5 py-2.5 bg-[#FF5C00] text-white rounded-full font-black text-xs uppercase border-2 border-[#1C120C] shadow-[3px_3px_0_#1C120C]"
                >
                  Mulai Pesan Kopi
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {myOrders.map((ord, idx) => (
                  <div
                    key={ord.id || idx}
                    className="bg-white rounded-2xl border-[3px] border-[#1C120C] p-4 shadow-[4px_4px_0_#1C120C] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase text-[#1C120C]/60">
                        TRX-2026-{String(ord.id).padStart(3, '0')}
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border-2 border-[#1C120C] ${ord.status === 'Selesai' ? 'bg-[#C9E265]' : ord.status === 'Proses' ? 'bg-[#FF5C00] text-white' : 'bg-[#F4F0EA]'
                        }`}>
                        {ord.status || 'Pending'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#1C120C]/80">{ord.alamat}</div>
                    <div className="flex items-center justify-between pt-2 border-t-2 border-[#F4F0EA] text-xs font-black">
                      <span>{ord.metode_pembayaran} • {ord.metode_pengiriman}</span>
                      <span>Rp {Number(ord.total_harga || 0).toLocaleString('id-ID')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuyAgain(ord)}
                      className="w-full mt-2 py-2.5 bg-[#FF5C00] text-white rounded-xl font-black text-xs uppercase tracking-wider border-2 border-[#1C120C] shadow-[3px_3px_0_#1C120C] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw size={14} strokeWidth={3} /> Beli Lagi
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: AKUN & PROFIL */}
        {activeTab === 'akun' && (
          <div className="space-y-4">
            <div className="bg-white rounded-[24px] border-[3px] border-[#1C120C] p-5 shadow-[5px_5px_0_#1C120C] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#C9E265] border-[3px] border-[#1C120C] flex items-center justify-center">
                  <User size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-base font-black uppercase">{customerName || 'Belum Login'}</h2>
                  <p className="text-[11px] font-bold text-[#1C120C]/65">
                    {customerName
                      ? (customerPhone || 'Akun Pelanggan Gombeng Coffee')
                      : 'Masuk atau daftar akun dulu sebelum memesan kopi'}
                  </p>
                </div>
              </div>

              {!customerName ? (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t-2 border-[#F4F0EA]">
                  <button
                    type="button"
                    onClick={() => { setAuthError(''); setAuthTab('login'); setIsAuthModalOpen(true); }}
                    className="py-3 bg-[#1C120C] text-white rounded-full font-black text-xs uppercase tracking-wider border-2 border-[#1C120C] shadow-[3px_3px_0_#FF5C00] flex items-center justify-center gap-1.5"
                  >
                    <LogIn size={14} /> Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthError(''); setAuthTab('register'); setIsAuthModalOpen(true); }}
                    className="py-3 bg-[#C9E265] text-[#1C120C] rounded-full font-black text-xs uppercase tracking-wider border-2 border-[#1C120C] shadow-[3px_3px_0_#1C120C]"
                  >
                    Daftar Akun
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2 border-t-2 border-[#F4F0EA]">
                  <div className="bg-[#F4F0EA] rounded-2xl border-2 border-[#1C120C] p-3 text-xs font-bold space-y-1">
                    <div className="flex justify-between">
                      <span className="opacity-70">Status Akun</span>
                      <span className="font-black text-green-700">Aktif ✓</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-70">Total Riwayat</span>
                      <span className="font-black">{myOrders.length} Pesanan</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-2.5 bg-white text-red-600 rounded-full font-black text-xs uppercase border-2 border-[#1C120C] flex items-center justify-center gap-2"
                  >
                    <LogOut size={14} /> Keluar Akun
                  </button>
                </div>
              )}
            </div>

            {/* Bagian Daftar Alamat (Sama seperti /pelanggan/akun versi mobile) */}
            {customerName && (
              <div className="bg-white rounded-[24px] border-[3px] border-[#1C120C] p-5 shadow-[5px_5px_0_#1C120C] space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#F4F0EA]">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-tight">Daftar Alamat</h3>
                    <p className="text-[10px] font-bold text-[#1C120C]/60">Alamat pengiriman tersimpan</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddressModal()}
                    className="flex items-center gap-1 bg-[#C9E265] text-[#1C120C] border-2 border-[#1C120C] shadow-[3px_3px_0_#1C120C] font-black uppercase text-[10px] px-3 py-2 rounded-full"
                  >
                    <Plus size={13} strokeWidth={3} /> Alamat Baru
                  </button>
                </div>

                {savedAddresses.length === 0 ? (
                  <div className="bg-[#F4F0EA] rounded-2xl border-2 border-dashed border-[#1C120C]/30 p-5 text-center space-y-2">
                    <MapPin size={24} className="mx-auto text-[#FF5C00]" />
                    <p className="text-xs font-black uppercase">Belum ada alamat</p>
                    <p className="text-[10px] font-bold text-[#1C120C]/65">Tambahkan alamat pengiriman agar checkout lebih cepat.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedAddresses.map(addr => (
                      <div key={addr.id} className="bg-[#F4F0EA] rounded-2xl border-2 border-[#1C120C] p-3.5 shadow-[3px_3px_0_#1C120C] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-black uppercase">{addr.name}</span>
                            <span className="text-[10px] font-bold text-[#1C120C]/60">• {addr.phone}</span>
                          </div>
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-white border border-[#1C120C]">
                            {addr.label || 'Rumah'}
                          </span>
                        </div>
                        <p className="text-xs font-bold leading-snug">{addr.street_details}</p>
                        {addr.other_details && <p className="text-[10px] font-bold text-[#1C120C]/65">{addr.other_details}</p>}
                        <p className="text-[10px] font-black uppercase text-[#FF5C00]">{addr.province_city_district}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-[#1C120C]/15">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openAddressModal(addr)}
                              className="text-[10px] font-black uppercase text-[#FF5C00]"
                            >
                              Ubah
                            </button>
                            {!addr.is_default && (
                              <button
                                type="button"
                                onClick={() => handleDeleteAddress(addr.id)}
                                className="text-[10px] font-black uppercase text-red-600"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                          {addr.is_default ? (
                            <span className="text-[9px] font-black uppercase px-2.5 py-1 rounded-full bg-[#C9E265] border-2 border-[#1C120C]">
                              Utama
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[9px] font-black uppercase px-2.5 py-1 rounded-full bg-white border-2 border-[#1C120C]"
                            >
                              Jadikan Utama
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FLOATING CART BAR */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-4 right-4 z-40 max-w-md mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-[#1C120C] text-white rounded-full px-5 py-3.5 border-[3px] border-[#1C120C] shadow-[4px_4px_0_#FF5C00] flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-[#C9E265] text-[#1C120C] w-7 h-7 rounded-full text-xs font-black flex items-center justify-center border-2 border-[#1C120C]">
                {cartCount}
              </span>
              <span className="text-xs font-black uppercase">Keranjang • Rp {cartTotal.toLocaleString('id-ID')}</span>
            </div>
            <span className="text-xs font-black text-[#C9E265] uppercase">Checkout →</span>
          </button>
        </div>
      )}

      {/* BOTTOM NAVIGATION (Hanya 4 tombol yang dibutuhkan pelanggan mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#F4F0EA]/95 backdrop-blur-md border-t-[3px] border-[#1C120C] px-2 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {[
            { id: 'home', label: 'Home', Icon: Coffee },
            { id: 'menu', label: 'Menu', Icon: ShoppingBag },
            { id: 'pesanan', label: 'Pesanan', Icon: Receipt },
            { id: 'akun', label: 'Akun', Icon: User }
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-full transition-all ${active ? 'bg-[#1C120C] text-[#C9E265]' : 'text-[#1C120C]/65'
                  }`}
              >
                <Icon size={18} strokeWidth={active ? 2.8 : 2} />
                <span className="text-[10px] font-black uppercase tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* DRAWER KERANJANG & FORM PEMESANAN (Sama seperti Web Shop) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[120] bg-[#1C120C]/75 backdrop-blur-xs flex items-end justify-center">
          <div className="w-full max-w-md bg-[#F4F0EA] rounded-t-[32px] border-t-4 border-x-4 border-[#1C120C] p-5 max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#1C120C] pb-3">
              <h3 className="text-base font-black uppercase">Keranjang & Pengiriman</h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-white border-2 border-[#1C120C] flex items-center justify-center"
              >
                <X size={16} strokeWidth={3} />
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="text-xs font-bold text-center py-6">Keranjang masih kosong.</p>
            ) : (
              <>
                <div className="space-y-2.5">
                  {cart.map(item => (
                    <div key={item._id} className="bg-white rounded-2xl border-2 border-[#1C120C] p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black truncate">{item.nama}</div>
                        <div className="text-[11px] font-bold text-[#FF5C00]">
                          Rp {(Number(item.harga) * item.jumlah).toLocaleString('id-ID')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateCartQty(item._id, -1)} className="w-6 h-6 rounded-full border-2 border-[#1C120C] bg-[#F4F0EA] flex items-center justify-center">
                          <Minus size={11} strokeWidth={3} />
                        </button>
                        <span className="text-xs font-black w-5 text-center">{item.jumlah}</span>
                        <button onClick={() => updateCartQty(item._id, 1)} className="w-6 h-6 rounded-full border-2 border-[#1C120C] bg-[#1C120C] text-white flex items-center justify-center">
                          <Plus size={11} strokeWidth={3} />
                        </button>
                        <button onClick={() => updateCartQty(item._id, -item.jumlah)} className="w-6 h-6 rounded-full text-red-600 flex items-center justify-center">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Form Data Pemesan (sama dengan web shop) */}
                <div className="bg-white rounded-2xl border-2 border-[#1C120C] p-3.5 space-y-2.5 text-xs">
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Nama Pemesan</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">No. WhatsApp</label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Wilayah / Kecamatan</label>
                    <select
                      value={kecamatan}
                      onChange={(e) => setKecamatan(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    >
                      {['Kalipuro', 'Gombengsari', 'Klatak', 'Bulusan', 'Ketapang', 'Luar Kalipuro'].map(k => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  {savedAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAddress(savedAddresses[0].street_details)}
                      className="text-[10px] font-black uppercase underline text-[#FF5C00]"
                    >
                      Pakai Alamat Tersimpan
                    </button>
                  )}
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Alamat Pengiriman</label>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jl. Gombengsari No. ..."
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-black uppercase">Total Tagihan</span>
                  <span className="text-lg font-black">Rp {cartTotal.toLocaleString('id-ID')}</span>
                </div>

                <button
                  onClick={openPaymentStep}
                  className="w-full py-3.5 bg-[#FF5C00] text-white rounded-full font-black text-xs uppercase tracking-widest border-2 border-[#1C120C] shadow-[4px_4px_0_#1C120C]"
                >
                  Pilih Pembayaran →
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL PEMBAYARAN NEO-BRUTALIST (Sama Persis dengan Web: COD / QRIS + Opsi Pengiriman + Upload Bukti) */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-[150] bg-[#1C120C]/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#F4F0EA] rounded-t-[32px] sm:rounded-[32px] border-4 border-[#1C120C] w-full max-w-md max-h-[92vh] overflow-y-auto">
            <div className="bg-[#C9E265] px-5 py-4 border-b-4 border-[#1C120C] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight">Checkout.</h3>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Pilih metode &amp; gas bayar</p>
              </div>
              <button
                onClick={() => { setIsPaymentModalOpen(false); setDeliveryError(''); }}
                className="w-9 h-9 rounded-full bg-white border-2 border-[#1C120C] flex items-center justify-center font-black"
              >
                ×
              </button>
            </div>

            <div className="p-5 space-y-5 bg-white">
              <div className="bg-[#1C120C] rounded-2xl px-4 py-3.5 flex items-center justify-between border-2 border-[#1C120C] shadow-[4px_4px_0_#FF5C00]">
                <span className="text-xs font-black text-white uppercase">Total Bill:</span>
                <span className="text-lg font-black text-[#C9E265]">Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>

              {/* Cara Bayar */}
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest mb-2">Cara Bayar</p>
                <div className="grid grid-cols-2 gap-3">
                  {['COD', 'QRIS'].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2.5 rounded-2xl border-[3px] font-black text-xs uppercase ${paymentMethod === m
                          ? 'border-[#1C120C] bg-[#C9E265] shadow-[3px_3px_0_#1C120C]'
                          : 'border-[#1C120C]/20 bg-[#F4F0EA] text-[#1C120C]/60'
                        }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Opsi Pengiriman */}
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest mb-2">Opsi Pengiriman</p>
                <div className="grid grid-cols-2 gap-3">
                  {['Kirim dari kedai', 'Ambil di kedai'].map(d => {
                    const isFarArea = ['Klatak', 'Bulusan', 'Ketapang', 'Luar Kalipuro'].includes(kecamatan);
                    const isUnderMinimum = !hasPremiumItem ? cartTotal < 60000 : cartTotal < 25000;
                    const isDisabled = d === 'Kirim dari kedai' && ((isFarArea && !hasPremiumItem) || isUnderMinimum);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          if (isDisabled) {
                            setDeliveryError(
                              isUnderMinimum
                                ? (!hasPremiumItem ? 'Min. belanja Rp 60rb untuk kurir kedai!' : 'Min. belanja Rp 25rb untuk delivery!')
                                : 'Area jauh, pilih Ambil di kedai atau tambah paket!'
                            );
                            return;
                          }
                          setDeliveryError('');
                          setDeliveryMethod(d);
                        }}
                        className={`py-2.5 px-2 rounded-2xl border-[3px] font-black text-[11px] uppercase flex items-center justify-center gap-1.5 ${deliveryMethod === d
                            ? 'border-[#1C120C] bg-[#FF5C00] text-white shadow-[3px_3px_0_#1C120C]'
                            : 'border-[#1C120C]/20 bg-[#F4F0EA] text-[#1C120C]/60'
                          } ${isDisabled ? 'opacity-45' : ''}`}
                      >
                        {d === 'Kirim dari kedai' ? <Navigation size={13} /> : <MapPin size={13} />}
                        <span>{d}</span>
                      </button>
                    );
                  })}
                </div>
                {deliveryError && (
                  <p className="mt-2 text-[11px] font-black bg-[#1C120C] text-white px-3 py-2 rounded-xl">
                    ⚠️ {deliveryError}
                  </p>
                )}
              </div>

              {/* Input Uang COD atau Upload Bukti QRIS */}
              {paymentMethod === 'COD' ? (
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest mb-2">Uang Pas / Kembalian?</p>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-sm">Rp</span>
                    <input
                      type="number"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      placeholder="0"
                      className="w-full bg-[#F4F0EA] border-[3px] border-[#1C120C] rounded-2xl pl-12 pr-4 py-3 text-sm font-black"
                    />
                  </div>
                  <div className="flex gap-2 mt-2.5">
                    <button
                      type="button"
                      onClick={() => setAmountPaid(String(cartTotal))}
                      className="text-[10px] font-black uppercase px-3.5 py-1.5 rounded-full border-2 border-[#1C120C] bg-white shadow-[2px_2px_0_#1C120C]"
                    >
                      Uang Pas
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmountPaid(String(cartTotal + 20000))}
                      className="text-[10px] font-black uppercase px-3.5 py-1.5 rounded-full border-2 border-[#1C120C] bg-white shadow-[2px_2px_0_#1C120C]"
                    >
                      + 20 Ribu
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#C9E265] border-[3px] border-[#1C120C] rounded-2xl p-4 text-center space-y-2.5">
                  <p className="text-xs font-black uppercase">Upload Bukti Transfer / QRIS</p>
                  <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-[#1C120C] rounded-xl cursor-pointer bg-white relative overflow-hidden">
                    {buktiPembayaran ? (
                      <img src={buktiPembayaran} alt="Bukti" className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="flex flex-col items-center text-[11px] font-black uppercase">
                        <Upload size={20} className="mb-1" />
                        <span>Klik Upload Foto Bukti</span>
                      </div>
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setBuktiFile(file);
                          const reader = new FileReader();
                          reader.onloadend = () => setBuktiPembayaran(String(reader.result || ''));
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="px-5 py-4 border-t-4 border-[#1C120C] bg-[#F4F0EA] flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.open('https://wa.me/6282338975768', '_blank')}
                className="px-4 py-3 rounded-full bg-white border-2 border-[#1C120C] font-black text-xs uppercase flex items-center gap-1.5"
              >
                <MessageCircle size={14} /> Chat
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isSubmitting || (paymentMethod === 'COD' && Number(amountPaid) < cartTotal) || (paymentMethod !== 'COD' && !buktiPembayaran)}
                className="flex-1 py-3 rounded-full bg-[#1C120C] text-white font-black text-xs uppercase tracking-widest border-2 border-[#1C120C] shadow-[4px_4px_0_#FF5C00] disabled:opacity-45"
              >
                {isSubmitting ? 'Memproses...' : 'Gas Bayar!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LOGIN / DAFTAR AKUN (Wajib sebelum pemesanan) */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[160] bg-[#1C120C]/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#F4F0EA] rounded-t-[32px] sm:rounded-[32px] border-4 border-[#1C120C] w-full max-w-md overflow-hidden">
            <div className="bg-[#C9E265] px-5 py-4 border-b-4 border-[#1C120C] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black uppercase tracking-tight">
                  {authTab === 'login' ? 'Masuk Akun.' : 'Daftar Akun.'}
                </h3>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-70">
                  Wajib login sebelum pesan kopi
                </p>
              </div>
              <button
                onClick={() => { setIsAuthModalOpen(false); setPendingProduct(null); }}
                className="w-9 h-9 rounded-full bg-white border-2 border-[#1C120C] flex items-center justify-center font-black"
              >
                ×
              </button>
            </div>

            <div className="p-5 bg-white space-y-4">
              <div className="grid grid-cols-2 gap-2 bg-[#F4F0EA] p-1 rounded-full border-2 border-[#1C120C]">
                <button
                  type="button"
                  onClick={() => { setAuthTab('login'); setAuthError(''); }}
                  className={`py-2 rounded-full text-xs font-black uppercase transition-all ${authTab === 'login' ? 'bg-[#1C120C] text-[#C9E265]' : 'text-[#1C120C]/65'
                    }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('register'); setAuthError(''); }}
                  className={`py-2 rounded-full text-xs font-black uppercase transition-all ${authTab === 'register' ? 'bg-[#1C120C] text-[#C9E265]' : 'text-[#1C120C]/65'
                    }`}
                >
                  Daftar Baru
                </button>
              </div>

              {authError && (
                <div className="bg-red-100 border-2 border-[#1C120C] text-red-800 px-3 py-2 rounded-xl text-xs font-black">
                  ⚠️ {authError}
                </div>
              )}

              {authTab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Email</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="contoh@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Password</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3.5 bg-[#FF5C00] text-white rounded-full font-black text-xs uppercase tracking-widest border-2 border-[#1C120C] shadow-[4px_4px_0_#1C120C] disabled:opacity-50"
                  >
                    {authLoading ? 'Memproses...' : 'Masuk & Lanjut Pesan'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Username</label>
                    <input
                      type="text"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="Contoh: dani"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">No. WhatsApp</label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Email</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="contoh@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-black uppercase text-[10px] mb-1">Password</label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-3.5 bg-[#1C120C] text-[#C9E265] rounded-full font-black text-xs uppercase tracking-widest border-2 border-[#1C120C] shadow-[4px_4px_0_#FF5C00] disabled:opacity-50"
                  >
                    {authLoading ? 'Mendaftar...' : 'Daftar & Lanjut Pesan'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / UBAH ALAMAT BARU (Profesional Mobile Version sama seperti Web AddressModal) */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-[170] bg-[#1C120C]/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#F4F0EA] rounded-t-[32px] sm:rounded-[32px] border-4 border-[#1C120C] w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-[#C9E265] px-5 py-4 border-b-4 border-[#1C120C] flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-black uppercase tracking-tight">
                  {editingAddress ? 'Ubah Alamat.' : 'Alamat Baru.'}
                </h3>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-70">
                  Lengkapi lokasi pengiriman Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="w-9 h-9 rounded-full bg-white border-2 border-[#1C120C] flex items-center justify-center font-black"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="p-5 bg-white space-y-3.5 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-black uppercase text-[10px] mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={addrForm.name}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Nama penerima"
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                  />
                </div>
                <div>
                  <label className="block font-black uppercase text-[10px] mb-1">Nomor Telepon</label>
                  <input
                    type="tel"
                    required
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black uppercase text-[10px] mb-1">Provinsi, Kota, Kecamatan</label>
                <input
                  type="text"
                  required
                  value={addrForm.province_city_district}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, province_city_district: e.target.value }))}
                  placeholder="Jawa Timur, Banyuwangi, Kalipuro"
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                />
              </div>

              <div className="relative">
                <label className="block font-black uppercase text-[10px] mb-1">Nama Jalan, Gedung, No. Rumah</label>
                <textarea
                  rows={2}
                  required
                  value={addrForm.street_details}
                  onChange={(e) => handleStreetAutocomplete(e.target.value)}
                  onBlur={() => setTimeout(() => setShowStreetSuggestions(false), 200)}
                  placeholder="Ketik nama jalan / dusun..."
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold resize-none"
                />
                {showStreetSuggestions && streetSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border-2 border-[#1C120C] rounded-xl shadow-lg z-30 max-h-40 overflow-y-auto divide-y divide-[#F4F0EA]">
                    {streetSuggestions.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setAddrForm(prev => ({
                            ...prev,
                            street_details: s.main,
                            other_details: s.sub || prev.other_details,
                            province_city_district: s.region || prev.province_city_district,
                            lat: s.lat,
                            lng: s.lng
                          }));
                          setShowStreetSuggestions(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#F4F0EA]"
                      >
                        <div className="font-black text-[11px]">{s.main}</div>
                        {s.sub && <div className="text-[10px] text-[#1C120C]/65 truncate">{s.sub}</div>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-black uppercase text-[10px] mb-1">Detail Lainnya (Patokan / Blok)</label>
                <input
                  type="text"
                  value={addrForm.other_details}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, other_details: e.target.value }))}
                  placeholder="Cth: Pagar hitam depan warung"
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-bold"
                />
              </div>

              <button
                type="button"
                onClick={handleDetectCurrentLocation}
                disabled={isDetectingLoc}
                className="w-full py-2.5 rounded-xl border-2 border-[#1C120C] bg-[#F4F0EA] font-black text-[11px] uppercase flex items-center justify-center gap-2"
              >
                <MapPin size={14} className="text-[#FF5C00]" />
                {isDetectingLoc ? 'Mendeteksi Lokasi GPS...' : 'Gunakan Lokasi Saat Ini (GPS)'}
              </button>

              <div>
                <label className="block font-black uppercase text-[10px] mb-1.5">Tandai Sebagai</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Rumah', 'Kantor'].map(lbl => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setAddrForm(prev => ({ ...prev, label: lbl }))}
                      className={`py-2 rounded-xl border-2 border-[#1C120C] font-black text-xs uppercase ${addrForm.label === lbl ? 'bg-[#1C120C] text-[#C9E265]' : 'bg-[#F4F0EA]'
                        }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={addrForm.is_default}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, is_default: e.target.checked }))}
                  className="w-4 h-4 accent-[#FF5C00]"
                />
                <span className="font-bold text-xs">Atur sebagai alamat utama</span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="w-1/2 py-3 rounded-full border-2 border-[#1C120C] bg-white font-black text-xs uppercase"
                >
                  Nanti Saja
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddr}
                  className="w-1/2 py-3 rounded-full border-2 border-[#1C120C] bg-[#FF5C00] text-white font-black text-xs uppercase shadow-[3px_3px_0_#1C120C] disabled:opacity-50"
                >
                  {isSavingAddr ? 'Menyimpan...' : 'Simpan Alamat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
