
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Calendar, 
  MapPin, 
  Heart, 
  Share2, 
  ArrowLeft, 
  Search, 
  Bell, 
  User, 
  Users, 
  Facebook, 
  Youtube, 
  ChevronRight,
  Newspaper,
  LayoutGrid,
  Bookmark,
  ExternalLink,
  Ticket,
  X,
  Loader2,
  Check,
  Zap,
  TrendingUp,
  Image as ImageIcon,
  Download,
  RefreshCw
} from 'lucide-react';
import { fetchNewsByTab, searchNews } from './services/geminiService';
import { NewsItem, TabType } from './types';

const CONFIG = {
  name: "Global News",
  design: {
    general: {
      backgroundColor: "#f8f9fd",
      buttonColor: "#1e293b",
      buttonText: "#ffffff",
      tintColor: "#3b82f6",
      isRTL: false
    }
  },
  menus: [
    { name: "News", icon: Newspaper },
    { name: "Categories", icon: LayoutGrid },
    { name: "Read later", icon: Bookmark },
    { name: "Profile", icon: User }
  ],
  subMenus: [
    { name: "Global Alerts", icon: Bell, color: "text-red-500", bg: "bg-red-50" },
    { name: "My Account", icon: User, color: "text-blue-500", bg: "bg-blue-50" },
    { name: "Journalist Network", icon: Users, color: "text-indigo-500", bg: "bg-indigo-50" },
    { name: "Official Facebook", icon: Facebook, color: "text-blue-700", bg: "bg-blue-100", link: "https://facebook.com" },
    { name: "Live TV Channel", icon: Youtube, color: "text-red-600", bg: "bg-red-50", link: "https://youtube.com" }
  ]
};

const CATEGORIES = ["Global", "Tech", "Market", "Health", "Culture"];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('News');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [favorites, setFavorites] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NewsItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Share and Toast state
  const [isShared, setIsShared] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadData = useCallback(async (tab: string, cat?: string) => {
    setLoading(true);
    try {
      const data = await fetchNewsByTab(tab, cat);
      setNews(data);
    } catch (e) {
      console.error("Failed to load data", e);
      setNews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'Read later' && activeTab !== 'Profile') {
      loadData(activeTab, selectedCategory || undefined);
    }
    const saved = localStorage.getItem('app_favorites_v2');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error("Corrupt local storage", e);
        setFavorites([]);
      }
    }
  }, [activeTab, selectedCategory, loadData]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  const toggleFavorite = (item: NewsItem) => {
    const isFav = favorites.find(f => f.id === item.id);
    let newFavs: NewsItem[];
    if (isFav) {
      newFavs = favorites.filter(f => f.id !== item.id);
      showToast("Removed from offline reading");
    } else {
      newFavs = [...favorites, item];
      showToast("Saved for offline reading");
    }
    setFavorites(newFavs);
    localStorage.setItem('app_favorites_v2', JSON.stringify(newFavs));
  };

  const handleShare = async (article: NewsItem) => {
    const shareData = {
      title: article.title,
      text: article.description,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareData.url);
        setIsShared(true);
        setTimeout(() => setIsShared(false), 2000);
        showToast("Link copied to clipboard");
      } catch (err) {
        alert('Could not copy link');
      }
    }
  };

  const performSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    const results = await searchNews(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  const renderHeader = () => {
    if (selectedArticle) {
      return (
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b p-4 flex items-center justify-between">
          <button onClick={() => setSelectedArticle(null)} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-800" />
          </button>
          <div className="flex gap-2">
            <button 
              onClick={() => handleShare(selectedArticle)} 
              className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-all active:scale-90"
            >
              {isShared ? <Check className="w-5 h-5 text-green-500" /> : <Share2 className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => toggleFavorite(selectedArticle)} 
              className={`p-2 rounded-full hover:bg-gray-100 ${favorites.find(f => f.id === selectedArticle.id) ? 'text-blue-600' : 'text-gray-400'}`}
            >
              <Bookmark className={`w-5 h-5 ${favorites.find(f => f.id === selectedArticle.id) ? 'fill-current' : ''}`} />
            </button>
          </div>
        </header>
      );
    }

    return (
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b px-6 py-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">
            {activeTab === 'News' ? 'The Global' : activeTab}
          </h1>
          <div className="flex items-center gap-1.5 mt-1">
             <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pulse Today</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="p-2.5 rounded-full bg-slate-100 text-slate-600 hover:bg-blue-600 hover:text-white transition-all active:scale-95"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
          <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
             <img src="https://picsum.photos/100/100?seed=avatar" alt="me" />
          </div>
        </div>
      </header>
    );
  };

  const renderSearchOverlay = () => {
    if (!isSearchOpen) return null;

    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-300">
        <div className="px-6 py-4 border-b flex items-center gap-4">
          <button onClick={() => { setIsSearchOpen(false); setSearchQuery(""); setSearchResults([]); }} className="p-2 rounded-full hover:bg-gray-100">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <form onSubmit={performSearch} className="flex-1 relative">
            <input 
              ref={searchInputRef}
              type="text" 
              placeholder="Deep search news, trends, tech..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-2xl py-3 px-12 text-sm font-semibold focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
          {isSearching ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">Scanning global networks...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Verified Results</h3>
              </div>
              {renderList(searchResults)}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full opacity-30 text-center px-10">
               <div className="w-20 h-20 bg-slate-200 rounded-3xl flex items-center justify-center mb-6 rotate-3">
                 <Search className="w-10 h-10 text-slate-500" />
               </div>
               <p className="font-black text-slate-800 uppercase tracking-tighter text-xl">Intelligent Search</p>
               <p className="text-sm mt-2">Ask Gemini for news across any topic, category, or region.</p>
             </div>
          )}
        </div>
      </div>
    );
  };

  const renderBreakingSection = () => {
    const breaking = news.filter(n => n.isBreaking);
    if (breaking.length === 0 || activeTab !== 'News' || selectedCategory) return null;

    return (
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4 px-2">
           <div className="flex items-center gap-2">
             <Zap className="w-4 h-4 text-amber-500 fill-current" />
             <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-900">Breaking Headlines</h2>
           </div>
           <div className="h-1 flex-1 bg-slate-100 mx-4 rounded-full"></div>
        </div>
        <div className="flex overflow-x-auto gap-4 scrollbar-hide pb-2 snap-x">
          {breaking.map(item => (
            <div 
              key={item.id}
              onClick={() => setSelectedArticle(item)}
              className="relative min-w-[300px] h-60 rounded-[32px] overflow-hidden snap-center cursor-pointer shadow-xl group"
            >
              <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1500ms]" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-red-600 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase animate-pulse">
                  Breaking
                </span>
                {item.isLive && (
                  <span className="bg-blue-600 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase">
                    Live
                  </span>
                )}
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">{item.category}</span>
                <h3 className="text-xl font-black text-white leading-tight mt-1 line-clamp-2">{item.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderList = (items: NewsItem[], emptyMsg = "Retrieving latest stories...") => (
    <div className="p-4 pb-24 space-y-6">
      {loading && !isSearchOpen ? (
        Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-[32px] overflow-hidden shadow-sm animate-pulse">
            <div className="h-56 bg-slate-200"></div>
            <div className="p-6 space-y-4">
              <div className="h-3 bg-slate-200 rounded w-1/4"></div>
              <div className="h-5 bg-slate-200 rounded w-3/4"></div>
              <div className="h-3 bg-slate-200 rounded w-full"></div>
            </div>
          </div>
        ))
      ) : items.length === 0 ? (
        <div className="text-center py-20 opacity-30">
          {loading ? (
             <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-blue-500" />
          ) : (
            <>
              <Newspaper className="w-16 h-16 mx-auto mb-4" />
              <p className="font-black uppercase tracking-widest">{emptyMsg}</p>
              <button 
                onClick={() => loadData(activeTab, selectedCategory || undefined)}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-full text-xs font-black flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-3 h-3" /> RETRY
              </button>
            </>
          )}
        </div>
      ) : (
        items.map((item) => (
          <div 
            key={item.id} 
            onClick={() => setSelectedArticle(item)}
            className="bg-white rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer border border-transparent hover:border-slate-100 flex flex-col group"
          >
            <div className="relative h-64 overflow-hidden">
              <img src={item.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
              <div className="absolute top-4 right-4 flex gap-2">
                <div className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full shadow-sm text-[9px] font-black text-slate-800 uppercase tracking-widest">
                  {item.category}
                </div>
                {item.isLive && (
                  <div className="bg-red-500/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
                    Live
                  </div>
                )}
              </div>
              {item.price && (
                <div className="absolute bottom-4 right-4 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2">
                   <Ticket className="w-3 h-3 text-blue-400" />
                   ${item.price}
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">
                <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-blue-500" /> {item.date}</div>
                <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-300" /> {item.locationName}</div>
              </div>
              <h3 className="font-black text-xl leading-tight text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                {item.title}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">{item.description}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderDetail = (article: NewsItem) => {
    const isSaved = favorites.some(f => f.id === article.id);
    return (
      <div className="animate-in slide-in-from-bottom-10 duration-700 bg-white min-h-screen">
        <div className="relative h-[55vh]">
          <img src={article.image} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent"></div>
          <div className="absolute bottom-12 left-8 right-8">
             <div className="flex gap-2 mb-4">
               <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg">
                 {article.category}
               </span>
               {article.isLive && (
                  <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-1 shadow-lg">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    Ongoing Live
                  </span>
               )}
             </div>
             <h1 className="text-3xl font-black text-slate-900 leading-tight drop-shadow-sm">{article.title}</h1>
          </div>
        </div>
        
        <div className="px-8 -mt-6 pb-40">
          <div className="grid grid-cols-2 gap-4 mb-10">
             <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-[28px] border border-slate-100">
                <div className="p-2.5 bg-white rounded-2xl shadow-sm"><MapPin className="w-4.5 h-4.5 text-blue-600" /></div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Reporting From</p>
                  <p className="text-xs font-black text-slate-800 line-clamp-1">{article.locationName}</p>
                </div>
             </div>
             <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-[28px] border border-slate-100">
                <div className="p-2.5 bg-white rounded-2xl shadow-sm"><Calendar className="w-4.5 h-4.5 text-orange-500" /></div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Publish Date</p>
                  <p className="text-xs font-black text-slate-800">{article.date}</p>
                </div>
             </div>
          </div>

          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" /> Full Narrative
              </h3>
              {article.price && <div className="text-blue-600 font-black text-sm tracking-tighter">TICKETS FROM ${article.price}</div>}
            </div>
            <div className="prose prose-slate max-w-none">
               <p className="text-slate-600 text-lg leading-relaxed font-medium mb-6 italic border-l-4 border-blue-500 pl-4 bg-blue-50/30 py-4 rounded-r-2xl">
                 {article.description}
               </p>
               <div className="text-slate-700 text-base leading-loose space-y-6">
                  {article.content?.split('\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
               </div>
            </div>
          </div>

          {article.photos && article.photos.length > 0 && (
            <div className="mb-12">
               <div className="flex items-center gap-2 mb-6">
                 <ImageIcon className="w-4 h-4 text-indigo-500" />
                 <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em]">Field Gallery</h3>
               </div>
               <div className="flex gap-4 overflow-x-auto pb-4 -mx-8 px-8 scrollbar-hide">
                  {article.photos.map((p, i) => (
                    <div key={i} className="min-w-[280px] h-48 rounded-[32px] overflow-hidden shadow-md flex-shrink-0">
                      <img src={p} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700" alt={`gallery-${i}`} />
                    </div>
                  ))}
               </div>
            </div>
          )}

          <div className="space-y-4">
             <button 
                onClick={() => toggleFavorite(article)}
                className={`w-full py-4 rounded-3xl font-black text-sm transition-all active:scale-95 flex items-center justify-center gap-3 border-2 ${isSaved ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-white border-slate-200 text-slate-700'}`}
              >
                {isSaved ? <Check className="w-5 h-5" /> : <Download className="w-5 h-5" />}
                {isSaved ? 'SAVED FOR OFFLINE' : 'SAVE FOR OFFLINE READING'}
              </button>
          </div>
          
          <div className="fixed bottom-10 left-8 right-8 z-50">
            <button 
              className="w-full py-5 rounded-[28px] font-black text-sm transition-all active:scale-95 shadow-2xl flex items-center justify-center gap-3 hover:brightness-110 shadow-blue-500/20"
              style={{ backgroundColor: CONFIG.design.general.buttonColor, color: CONFIG.design.general.buttonText }}
            >
              {article.price ? <Ticket className="w-5 h-5" /> : <ExternalLink className="w-5 h-5" />}
              {article.price ? `RESERVE TICKETS - $${article.price}` : 'ACCESS COMPLETE REPORT'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCategories = () => (
    <div className="p-6 pb-32 space-y-6">
       <div className="grid grid-cols-2 gap-4">
        {CATEGORIES.map((cat) => (
          <div 
            key={cat}
            onClick={() => { setSelectedCategory(cat); setActiveTab('News'); }}
            className="relative h-48 rounded-[40px] overflow-hidden cursor-pointer group shadow-lg"
          >
            <img 
              src={`https://picsum.photos/seed/${cat}/600/600`} 
              className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-[2000ms]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent flex flex-col justify-end p-6">
              <span className="text-white font-black text-xl tracking-tight leading-none mb-1">{cat}</span>
              <p className="text-blue-400 text-[9px] font-black uppercase tracking-widest">Global Desk</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="pb-32 animate-in fade-in duration-700">
      <div className="bg-white p-12 text-center border-b rounded-b-[60px] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
        <div className="relative w-32 h-32 mx-auto mb-6">
          <div className="absolute inset-0 bg-blue-500 rounded-[38%] rotate-12 opacity-10 animate-pulse"></div>
          <div className="relative w-32 h-32 rounded-[38%] overflow-hidden border-4 border-white shadow-2xl">
             <img src="https://picsum.photos/400/400?seed=reporter" alt="avatar" />
          </div>
          <div className="absolute bottom-1 right-2 bg-blue-500 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center text-white shadow-lg">
             <Check className="w-4 h-4 font-black" />
          </div>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-1">Marcus Thorne</h2>
        <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Chief Correspondent</p>
        
        <div className="flex justify-center gap-12 mt-10">
           <div className="text-center group cursor-pointer">
             <div className="font-black text-2xl text-slate-900 group-hover:text-blue-600 transition-colors">4.8k</div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Impact</div>
           </div>
           <div className="text-center group cursor-pointer">
             <div className="font-black text-2xl text-slate-900 group-hover:text-blue-600 transition-colors">
               {favorites.length}
             </div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Saved</div>
           </div>
        </div>
      </div>
      
      <div className="mt-10 px-6 space-y-4">
        {CONFIG.subMenus.map((menu, idx) => (
          <div 
            key={idx}
            onClick={() => menu.link && window.open(menu.link, '_blank')}
            className="flex items-center justify-between p-5 bg-white rounded-[32px] hover:bg-slate-50 transition-all cursor-pointer group shadow-sm border border-slate-50"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3.5 ${menu.bg} rounded-2xl group-hover:scale-110 transition-transform duration-500`}>
                <menu.icon className={`w-5 h-5 ${menu.color}`} />
              </div>
              <span className="font-black text-slate-700 text-sm tracking-tight">{menu.name}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
               <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderContent = () => {
    if (selectedArticle) {
      return renderDetail(selectedArticle);
    }

    switch (activeTab) {
      case 'News':
        return renderList(news);
      case 'Categories':
        return renderCategories();
      case 'Read later':
        return (
          <div className="animate-in fade-in duration-500">
            <div className="px-6 pt-6 flex items-center justify-between">
               <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Offline Library</h2>
               <div className="bg-blue-100 text-blue-600 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                 {favorites.length} Articles
               </div>
            </div>
            {renderList(favorites, "Your offline library is empty. Save stories to read them without an internet connection.")}
          </div>
        );
      case 'Profile':
        return renderProfile();
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen max-w-md mx-auto relative shadow-2xl flex flex-col`} style={{ backgroundColor: CONFIG.design.general.backgroundColor }}>
      {renderHeader()}
      {renderSearchOverlay()}
      
      <main className="flex-1 overflow-y-auto scrollbar-hide">
        {activeTab === 'News' && !selectedArticle && renderBreakingSection()}
        {renderContent()}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl text-xs font-black uppercase tracking-widest flex items-center gap-3">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
            {toastMessage}
          </div>
        </div>
      )}

      {!selectedArticle && !isSearchOpen && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/70 backdrop-blur-2xl rounded-[38px] flex justify-around py-3 px-4 z-50 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white/50">
          {CONFIG.menus.map((menu) => (
            <button 
              key={menu.name}
              onClick={() => { setActiveTab(menu.name as TabType); setSelectedCategory(null); }}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === menu.name ? 'scale-110' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <div className={`p-3 rounded-[24px] ${activeTab === menu.name ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30' : ''}`}>
                <menu.icon className="w-6 h-6" />
              </div>
              {activeTab === menu.name && (
                <div className="w-1 h-1 bg-blue-600 rounded-full"></div>
              )}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

export default App;
