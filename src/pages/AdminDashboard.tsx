import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Package, Users, Image, MessageSquare, Star, LogOut, Plus, Pencil, Trash2,
  Eye, EyeOff, RefreshCw, UploadCloud, X, Layout, Film,
} from "lucide-react";
import { adminApi, getAdminPassword, clearAdminPassword } from "@/lib/adminApi";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Tab = "home_media" | "packages" | "clients" | "gallery" | "testimonials" | "enquiries";

// ─── File Upload Zone ─────────────────────────────────────
const FileUploadZone = ({
  accept,
  multiple = false,
  maxSizeMB = 50,
  onFiles,
  label,
  subLabel,
}: {
  accept: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFiles: (files: File[]) => void;
  label?: string;
  subLabel?: string;
}) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid: File[] = [];
    const maxBytes = maxSizeMB * 1024 * 1024;
    Array.from(fileList).forEach((f) => {
      if (f.size > maxBytes) return;
      valid.push(f);
    });
    if (valid.length > 0) onFiles(valid);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded p-8 text-center cursor-pointer transition-colors ${
        dragging ? "border-primary bg-primary/5" : "border-primary/40 hover:border-primary"
      }`}
    >
      <UploadCloud size={32} className="mx-auto mb-3 text-primary/60" />
      <p className="font-body text-xs text-secondary-foreground/70 mb-1">
        {label || "Drag & drop files here, or click to browse"}
      </p>
      <p className="font-body text-[10px] text-secondary-foreground/30">
        {subLabel || `Max ${maxSizeMB}MB per file`}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
};

// ─── Upload helper ────────────────────────────────────────
async function uploadToStorage(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() || "bin";
  const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
  const safeName = baseName.replace(/[^a-zA-Z0-9_-]/g, "-").toLowerCase() || "file";
  const safeFolder = folder.split('/').map(p => p.replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase().replace(/^_+|_+$/g, '') || 'unknown').join('/');
  
  // ensure no double dots can ever exist
  let path = `${safeFolder}/${Date.now()}_${Math.random().toString(36).slice(2)}_${safeName}.${ext}`;
  path = path.replace(/\.{2,}/g, '.');

  const signedUpload = await adminApi.createSignedUploadUrl(path);
  const { error } = await supabase.storage
    .from("media")
    .uploadToSignedUrl(signedUpload.path, signedUpload.token, file, {
      contentType: file.type || undefined,
      upsert: false,
    });
  if (error) throw error;
  const { data } = supabase.storage.from("media").getPublicUrl(signedUpload.path);
  return data.publicUrl;
}

// ─── File Preview Card ───────────────────────────────────
const FilePreview = ({ file, onRemove }: { file: File; onRemove: () => void }) => {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  return (
    <div className="flex items-center gap-3 bg-charcoal-light p-2 border border-charcoal-light">
      {preview ? (
        <img src={preview} alt="" className="w-12 h-12 object-cover" />
      ) : (
        <div className="w-12 h-12 bg-secondary flex items-center justify-center">
          <Film size={16} className="text-secondary-foreground/30" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-body text-xs text-secondary-foreground truncate">{file.name}</p>
        <p className="font-body text-[10px] text-secondary-foreground/30">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
      </div>
      <button onClick={onRemove} className="text-secondary-foreground/30 hover:text-destructive"><X size={14} /></button>
    </div>
  );
};

// ─── Upload Progress ──────────────────────────────────────
const UploadProgress = ({ progress }: { progress: number }) => (
  <div className="w-full h-1.5 bg-charcoal-light overflow-hidden rounded-full">
    <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
  </div>
);

// ─── Section Header with Refresh ─────────────────────────
const SectionHeader = ({ title, onRefresh, refreshing, children }: {
  title: string; onRefresh: () => void; refreshing: boolean; children?: React.ReactNode;
}) => (
  <div className="flex items-center justify-between mb-6">
    <h2 className="font-heading text-xl text-secondary-foreground">{title}</h2>
    <div className="flex items-center gap-2">
      {children}
      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="w-8 h-8 flex items-center justify-center text-secondary-foreground/40 hover:text-primary transition-colors disabled:opacity-50"
        title="Refresh"
      >
        <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
      </button>
    </div>
  </div>
);

// ─── Main Dashboard ──────────────────────────────────────
const AdminDashboard = () => {
  const [tab, setTab] = useState<Tab>("home_media");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadTestimonialCount, setUnreadTestimonialCount] = useState(0);
  const [pendingTestimonialsData, setPendingTestimonialsData] = useState<any[]>([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchUnread = async () => {
      if (getAdminPassword()) {
        try {
          const result = await adminApi.list("enquiries");
          setUnreadCount(result.filter((r: any) => !r.responded && r.package_interest !== "TESTIMONIAL").length);
          setUnreadTestimonialCount(result.filter((r: any) => !r.responded && r.package_interest === "TESTIMONIAL").length);
        } catch (e) {}
      }
    };
    fetchUnread();
  }, []);

  useEffect(() => {
    if (!getAdminPassword()) {
      navigate("/admin");
      return;
    }
    loadData();
    if (tab === "enquiries") setUnreadCount(0);
    if (tab === "testimonials") setUnreadTestimonialCount(0);
  }, [tab]);

  const tableForTab = (t: Tab) => {
    if (t === "clients") return "client_portals";
    if (t === "home_media") return "site_assets";
    if (t === "gallery") return "gallery_items";
    return t;
  };

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const result = await adminApi.list(tableForTab(tab));
      if (tab === "testimonials") {
        setData(result);
        const enqResult = await adminApi.list("enquiries");
        setPendingTestimonialsData(enqResult.filter((r: any) => !r.responded && r.package_interest === "TESTIMONIAL"));
      } else if (tab === "enquiries") {
        setData(result.filter((r: any) => r.package_interest !== "TESTIMONIAL"));
      } else {
        setData(result);
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleRefresh = () => loadData(true);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      const itemToDel = data.find((d) => d.id === id);
      const urlsToRemove: string[] = [];
      if (itemToDel) {
        if (itemToDel.url && typeof itemToDel.url === "string") urlsToRemove.push(itemToDel.url);
        if (itemToDel.album_photos && Array.isArray(itemToDel.album_photos)) urlsToRemove.push(...itemToDel.album_photos);
        if (itemToDel.video_links && Array.isArray(itemToDel.video_links)) urlsToRemove.push(...itemToDel.video_links.map((v: any) => v.url || v));
      }

      await adminApi.delete(tableForTab(tab), id);
      
      for (const url of urlsToRemove) {
        try {
          if (!url) continue;
          const urlStr = typeof url === 'string' ? url : '';
          const matches = urlStr.match(/\/object\/public\/media\/(.+)$/);
          if (matches && matches[1]) {
            await adminApi.deleteFile(matches[1]);
          }
        } catch (e) {
          console.error("Failed to delete storage file", e);
        }
      }

      toast({ title: "Deleted" });
      loadData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleSave = async (formData: any) => {
    try {
      const table = tableForTab(tab);
      if (editItem?.id) {
        await adminApi.update(table, editItem.id, formData);
        toast({ title: "Updated" });
      } else {
        await adminApi.create(table, formData);
        toast({ title: "Created" });
      }
      setShowForm(false);
      setEditItem(null);
      loadData();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleLogout = () => {
    clearAdminPassword();
    navigate("/admin");
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "home_media", label: "Home Media", icon: <Layout size={16} /> },
    { id: "packages", label: "Packages", icon: <Package size={16} /> },
    { id: "clients", label: "Client Portals", icon: <Users size={16} /> },
    { id: "gallery", label: "Gallery", icon: <Image size={16} /> },
    { id: "testimonials", label: "Testimonials", icon: <Star size={16} /> },
    { id: "enquiries", label: "Enquiries", icon: <MessageSquare size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-secondary">
      <header className="border-b border-charcoal-light px-6 py-4 flex items-center justify-between">
        <h1 className="font-heading text-lg text-primary tracking-wider">Atelier Admin</h1>
        <button onClick={handleLogout} className="flex items-center gap-2 font-body text-xs text-secondary-foreground/50 hover:text-secondary-foreground transition-colors">
          <LogOut size={14} /> Logout
        </button>
      </header>

      <div className="flex">
        <nav className="w-56 border-r border-charcoal-light min-h-[calc(100vh-57px)] p-4 hidden md:block">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setShowForm(false); setEditItem(null); }}
              className={`w-full flex items-center justify-between px-3 py-2 mb-1 font-body text-xs tracking-wider transition-colors ${
                tab === t.id ? "bg-primary/10 text-primary" : "text-secondary-foreground/50 hover:text-secondary-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                {t.icon} {t.label}
              </div>
              {t.id === "enquiries" && unreadCount > 0 && tab !== "enquiries" && (
                <span className="bg-primary text-primary-foreground text-[10px] w-4 h-4 flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
              {t.id === "testimonials" && unreadTestimonialCount > 0 && tab !== "testimonials" && (
                <span className="bg-primary text-primary-foreground text-[10px] w-4 h-4 flex items-center justify-center font-bold">
                  {unreadTestimonialCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="md:hidden flex overflow-x-auto border-b border-charcoal-light w-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setShowForm(false); setEditItem(null); }}
              className={`flex items-center gap-1 px-4 py-3 font-body text-[10px] tracking-wider whitespace-nowrap relative ${
                tab === t.id ? "text-primary border-b-2 border-primary" : "text-secondary-foreground/50"
              }`}
            >
              {t.icon} {t.label}
              {t.id === "enquiries" && unreadCount > 0 && tab !== "enquiries" && (
                <span className="absolute top-2 right-1 lg:right-2 bg-primary text-primary-foreground text-[8px] w-3 h-3 flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
              {t.id === "testimonials" && unreadTestimonialCount > 0 && tab !== "testimonials" && (
                <span className="absolute top-2 right-1 lg:right-2 bg-primary text-primary-foreground text-[8px] w-3 h-3 flex items-center justify-center font-bold">
                  {unreadTestimonialCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6">
          {tab === "home_media" ? (
            <HomeMediaSection data={data} loading={loading} refreshing={refreshing} onRefresh={handleRefresh} onSave={handleSave} onDelete={handleDelete} />
          ) : (
            <>
              <SectionHeader
                title={tab === "clients" ? "Client Portals" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                onRefresh={handleRefresh}
                refreshing={refreshing}
              >
                {tab !== "enquiries" && (
                  <button
                    onClick={() => { setEditItem(null); setShowForm(true); }}
                    className="flex items-center gap-2 font-body text-xs tracking-wider px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <Plus size={14} /> Add New
                  </button>
                )}
              </SectionHeader>

              {showForm ? (
                <AdminForm tab={tab} item={editItem} onSave={handleSave} onCancel={() => { setShowForm(false); setEditItem(null); }} />
              ) : loading ? (
                <div className="text-center py-20">
                  <p className="font-body text-sm text-secondary-foreground/40">Loading...</p>
                </div>
              ) : (
                <>
                  {tab === "testimonials" && pendingTestimonialsData.length > 0 && (
                    <div className="mb-8">
                      <h3 className="font-heading text-lg text-primary tracking-wider mb-4 border-b border-primary/20 pb-2">Pending Testimonials ({pendingTestimonialsData.length})</h3>
                      <div className="grid gap-4">
                        {pendingTestimonialsData.map((pt) => {
                          let quote = pt.message || "";
                          if (quote.startsWith('NEW TESTIMONIAL SUBMISSION:\n\n"')) {
                            quote = quote.substring(30);
                            if (quote.endsWith('"')) quote = quote.substring(0, quote.length - 1);
                          }
                          return (
                            <div key={pt.id} className="p-4 border border-primary/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                              <div>
                                <p className="font-body text-sm text-secondary-foreground mb-2 whitespace-pre-wrap">"{quote}"</p>
                                <p className="font-body text-xs tracking-wider uppercase text-primary">— {pt.name}, {pt.venue}</p>
                              </div>
                              <button 
                                onClick={async () => {
                                  try {
                                    await adminApi.create("testimonials", { couple: pt.name, location: pt.venue, quote, sort_order: 999 });
                                    await adminApi.update("enquiries", pt.id, { responded: true });
                                    toast({ title: "Approved & Added" });
                                    loadData();
                                  } catch (err: any) {
                                    toast({ title: "Error", description: err.message, variant: "destructive" });
                                  }
                                }}
                                className="font-body text-xs tracking-wider uppercase px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
                              >
                                Approve & Add
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {data.length === 0 && (!pendingTestimonialsData.length || tab !== "testimonials") ? (
                    <div className="text-center py-20 border border-dashed border-charcoal-light">
                      <p className="font-body text-sm text-secondary-foreground/40 mb-4">No items yet</p>
                      {tab !== "enquiries" && (
                        <button onClick={() => setShowForm(true)} className="font-body text-xs tracking-wider px-4 py-2 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
                          Create First Entry
                        </button>
                      )}
                    </div>
                  ) : data.length > 0 ? (
                    <DataTable tab={tab} data={data} onEdit={(item) => { setEditItem(item); setShowForm(true); }} onDelete={handleDelete} onToggleResponded={handleRefresh} />
                  ) : null}
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

// ─── Home Media Section ──────────────────────────────────
const HomeMediaSection = ({ data, loading, refreshing, onRefresh, onSave, onDelete }: {
  data: any[]; loading: boolean; refreshing: boolean;
  onRefresh: () => void; onSave: (d: any) => void; onDelete: (id: string) => void;
}) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const getAsset = (key: string) => data.find((d) => d.key === key);

  const handleUpload = async (files: File[], key: string, type: string) => {
    setUploading(key);
    setProgress(0);
    try {
      const url = await uploadToStorage(files[0], `home/${key}`);
      setProgress(50);
      const existing = getAsset(key);
      if (existing) {
        await onSave({ url, type, key });
        // Actually update via the API
        const adminPassword = getAdminPassword();
        if (adminPassword) {
          await adminApi.update("site_assets", existing.id, { url, type, key });
          try {
            if (existing.url) {
              const matches = existing.url.match(/\/object\/public\/media\/(.+)$/);
              if (matches && matches[1]) await adminApi.deleteFile(matches[1]);
            }
          } catch (e) { console.error(e); }
        }
      } else {
        await adminApi.create("site_assets", { url, type, key });
      }
      setProgress(100);
      toast({ title: "Uploaded", description: `${key} updated successfully` });
      onRefresh();
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
    setUploading(null);
  };

  const handleMultiUpload = async (files: File[], key: string) => {
    setUploading(key);
    setProgress(0);
    try {
      // Delete existing strip images
      const existingStrips = data.filter((d) => d.key.startsWith(`${key}_`));
      for (const s of existingStrips) {
        await adminApi.delete("site_assets", s.id);
        try {
          if (s.url) {
            const matches = s.url.match(/\/object\/public\/media\/(.+)$/);
            if (matches && matches[1]) await adminApi.deleteFile(matches[1]);
          }
        } catch (e) { console.error(e); }
      }
      // Upload new ones
      for (let i = 0; i < files.length; i++) {
        const url = await uploadToStorage(files[i], `home/${key}`);
        await adminApi.create("site_assets", { url, type: "image", key: `${key}_${i}` });
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      toast({ title: "Uploaded", description: `${files.length} images uploaded` });
      onRefresh();
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
    setUploading(null);
  };

  if (loading) return <div className="text-center py-20"><p className="font-body text-sm text-secondary-foreground/40">Loading...</p></div>;

  const mediaItems = [
    {
      id: "hero_video",
      label: "Hero Section",
      desc: "Replace the fullscreen hero background video or image",
      fields: [
        { key: "hero_video", label: "Hero Background Video", accept: ".mp4,.mov", type: "video", maxMB: 2048, note: "Loops silently behind the hero. Recommended: 15–30s, landscape 1920×1080." },
        { key: "hero_fallback", label: "Hero Fallback Image (mobile / slow connections)", accept: ".jpg,.jpeg,.png,.webp", type: "image", maxMB: 10 },
      ],
    },
    {
      id: "philosophy",
      label: "Philosophy Section",
      desc: "Replace the portrait image beside the philosophy text",
      fields: [
        { key: "philosophy_image", label: "Philosophy Section Image", accept: ".jpg,.jpeg,.png,.webp", type: "image", maxMB: 20 },
      ],
    },
    {
      id: "showreel",
      label: "Showreel Section",
      desc: "Replace the full-width signature showreel video",
      fields: [
        { key: "showreel_video", label: "Showreel Video", accept: ".mp4,.mov", type: "video", maxMB: 2048, note: "Displayed as a full-width cinematic player on the home page." },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="Home Page Media" onRefresh={onRefresh} refreshing={refreshing} />

      {mediaItems.map((section) => (
        <div key={section.id} className="border border-charcoal-light p-6">
          <h3 className="font-heading text-lg text-secondary-foreground mb-1">{section.label}</h3>
          <p className="font-body text-xs text-secondary-foreground/40 mb-4">{section.desc}</p>
          <div className="space-y-4">
            {section.fields.map((field) => {
              const asset = getAsset(field.key);
              return (
                <div key={field.key}>
                  <label className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 mb-2 block">{field.label}</label>
                  {asset && (
                    <div className="mb-3 p-3 bg-charcoal-light border border-charcoal-light relative group">
                      {field.type === "image" ? (
                        <img src={asset.url} alt="" className="w-32 h-20 object-cover" />
                      ) : (
                        <p className="font-body text-xs text-primary truncate">{asset.url}</p>
                      )}
                      <button 
                        onClick={() => onDelete(asset.id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-destructive flex items-center justify-center text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete asset"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                  <FileUploadZone
                    accept={field.accept}
                    maxSizeMB={field.maxMB}
                    onFiles={(files) => handleUpload(files, field.key, field.type)}
                    subLabel={field.note || `${field.accept} up to ${field.maxMB}MB`}
                  />
                  {uploading === field.key && <UploadProgress progress={progress} />}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Instagram Strip */}
      <div className="border border-charcoal-light p-6">
        <h3 className="font-heading text-lg text-secondary-foreground mb-1">Instagram Strip</h3>
        <p className="font-body text-xs text-secondary-foreground/40 mb-4">Replace the 6 preview images shown in the Instagram feed strip</p>
        
        {/* Show existing */}
        {(() => {
          const stripImages = data.filter((d) => d.key.startsWith("instagram_strip_"));
          return stripImages.length > 0 ? (
            <div className="grid grid-cols-6 gap-1 mb-4">
              {stripImages.map((img) => (
                <div key={img.id} className="relative group aspect-square bg-charcoal-light">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => onDelete(img.id)}
                    className="absolute top-2 right-2 w-8 h-8 bg-destructive flex items-center justify-center text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete asset"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : null;
        })()}

        <FileUploadZone
          accept=".jpg,.jpeg,.png,.webp"
          multiple
          maxSizeMB={10}
          onFiles={(files) => handleMultiUpload(files.slice(0, 6), "instagram_strip")}
          label="Drop 6 square images here"
          subLabel="JPG, PNG, WEBP up to 10MB each · Square crop recommended"
        />
        {uploading === "instagram_strip" && <UploadProgress progress={progress} />}
      </div>
    </div>
  );
};

// ─── Data Table ───────────────────────────────────────────
const DataTable = ({ tab, data, onEdit, onDelete, onToggleResponded }: {
  tab: Tab; data: any[]; onEdit: (item: any) => void; onDelete: (id: string) => void; onToggleResponded: (d: any) => void;
}) => {
  if (tab === "packages") {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-charcoal-light">
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Type</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Tier</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Price</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Badge</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-b border-charcoal-light/50 hover:bg-charcoal-light/20">
                <td className="font-body text-xs text-secondary-foreground/70 py-3 px-2 capitalize">{item.type}</td>
                <td className="font-body text-xs text-secondary-foreground py-3 px-2">{item.tier}</td>
                <td className="font-body text-xs text-primary py-3 px-2">{item.price}</td>
                <td className="font-body text-xs text-secondary-foreground/50 py-3 px-2">{item.badge || "—"}</td>
                <td className="py-3 px-2 text-right">
                  <button onClick={() => onEdit(item)} className="text-secondary-foreground/40 hover:text-primary mr-2"><Pencil size={14} /></button>
                  <button onClick={() => onDelete(item.id)} className="text-secondary-foreground/40 hover:text-destructive"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === "clients") {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-charcoal-light">
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Client</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Slug</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Date</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2">Visible</th>
              <th className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-b border-charcoal-light/50 hover:bg-charcoal-light/20">
                <td className="font-body text-xs text-secondary-foreground py-3 px-2">{item.client_name}</td>
                <td className="font-body text-xs text-primary py-3 px-2">/client/{item.unique_id}</td>
                <td className="font-body text-xs text-secondary-foreground/50 py-3 px-2">{item.event_date || "—"}</td>
                <td className="py-3 px-2">{item.visible ? <Eye size={14} className="text-primary" /> : <EyeOff size={14} className="text-secondary-foreground/30" />}</td>
                <td className="py-3 px-2 text-right">
                  <button onClick={() => onEdit(item)} className="text-secondary-foreground/40 hover:text-primary mr-2"><Pencil size={14} /></button>
                  <button onClick={() => onDelete(item.id)} className="text-secondary-foreground/40 hover:text-destructive"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (tab === "testimonials") {
    return (
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.id} className="border border-charcoal-light p-4 flex justify-between items-start">
            <div className="flex-1">
              <p className="font-body text-sm text-secondary-foreground/70 italic mb-2">"{item.quote}"</p>
              <p className="font-body text-xs text-primary">{item.couple} — {item.location}</p>
            </div>
            <div className="flex gap-2 ml-4">
              <button onClick={() => onEdit(item)} className="text-secondary-foreground/40 hover:text-primary"><Pencil size={14} /></button>
              <button onClick={() => onDelete(item.id)} className="text-secondary-foreground/40 hover:text-destructive"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === "gallery") {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {data.map((item) => (
          <div key={item.id} className="border border-charcoal-light overflow-hidden group">
            <div className="aspect-square bg-charcoal-light relative">
              {item.url && <img src={item.url} alt={item.title} className="w-full h-full object-cover" />}
              <div className="absolute inset-0 bg-secondary/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => onEdit(item)} className="w-8 h-8 bg-primary flex items-center justify-center"><Pencil size={12} className="text-primary-foreground" /></button>
                <button onClick={() => onDelete(item.id)} className="w-8 h-8 bg-destructive flex items-center justify-center"><Trash2 size={12} className="text-destructive-foreground" /></button>
              </div>
            </div>
            <div className="p-2">
              <p className="font-body text-[10px] text-secondary-foreground/50 uppercase">{item.type} · {item.category}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === "enquiries") {
    return (
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.id} className={`border p-4 ${item.responded ? "border-charcoal-light/30" : "border-primary/30"}`}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-body text-sm text-secondary-foreground">{item.name} & {item.partner_name}</p>
                <p className="font-body text-xs text-secondary-foreground/40">{item.email} · {item.phone}</p>
              </div>
              <span className={`font-body text-[10px] tracking-wider uppercase px-2 py-1 ${item.responded ? "bg-charcoal-light text-secondary-foreground/40" : "bg-primary/10 text-primary"}`}>
                {item.responded ? "Responded" : "New"}
              </span>
            </div>
            <p className="font-body text-xs text-secondary-foreground/50 mb-1">
              Date: {item.wedding_date} · {item.venue || "No venue"} · {item.package_interest || "Undecided"}
            </p>
            {item.message && <p className="font-body text-xs text-secondary-foreground/60 italic">"{item.message}"</p>}
            <div className="mt-2 flex items-center gap-2">
              {!item.responded && (
                <button
                  onClick={() => {
                    adminApi.update("enquiries", item.id, { responded: true }).then(() => onToggleResponded({}));
                  }}
                  className="font-body text-[10px] tracking-wider uppercase px-3 py-1 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  Mark Responded
                </button>
              )}
              <button
                onClick={() => onDelete(item.id)}
                className="font-body text-[10px] tracking-wider uppercase px-3 py-1 border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
};

// ─── Admin Form ───────────────────────────────────────────
const AdminForm = ({ tab, item, onSave, onCancel }: { tab: Tab; item: any; onSave: (data: any) => void; onCancel: () => void }) => {
  const [form, setForm] = useState<any>(item || {});
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [pendingVideos, setPendingVideos] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const update = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));
  const inputClass = "w-full font-body text-sm bg-charcoal-light border border-charcoal-light px-4 py-3 text-secondary-foreground placeholder:text-secondary-foreground/30 focus:outline-none focus:border-primary transition-colors";
  const labelClass = "font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 mb-1 block";

  if (tab === "enquiries") {
    onSave({ responded: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { id, created_at, updated_at, ...rest } = form;

    if (tab === "gallery") {
      if (!rest.type) rest.type = "photo";
    }
    if (tab === "packages") {
      if (!rest.type) rest.type = "single";
    }

    // Handle file uploads for gallery and clients
    if (tab === "gallery" && pendingFiles.length > 0) {
      setUploading(true);
      try {
        const firstUrl = await uploadToStorage(pendingFiles[0], "gallery");
        rest.url = firstUrl;
        if (!rest.thumbnail_url || !form.id) rest.thumbnail_url = firstUrl;
        setUploadProgress(Math.round((1 / pendingFiles.length) * 100));

        // If creating new, and multiple files uploaded, insert extra records
        if (!form.id) {
          for (let i = 1; i < pendingFiles.length; i++) {
            const url = await uploadToStorage(pendingFiles[i], "gallery");
            const extraItem = { ...rest, url, thumbnail_url: url };
            await adminApi.create("gallery_items", extraItem);
            setUploadProgress(Math.round(((i + 1) / pendingFiles.length) * 100));
          }
        }
      } catch (err: any) {
        toast({ title: "Upload failed", description: err.message, variant: "destructive" });
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    if (tab === "clients" && (pendingFiles.length > 0 || pendingVideos.length > 0)) {
      setUploading(true);
      try {
        const urls: string[] = [...(rest.album_photos || [])];
        for (let i = 0; i < pendingFiles.length; i++) {
          const url = await uploadToStorage(pendingFiles[i], `clients/${form.unique_id || "unknown"}`);
          urls.push(url);
          setUploadProgress(Math.round(((i + 1) / (pendingFiles.length + pendingVideos.length)) * 100));
        }
        rest.album_photos = urls;

        const videos: any[] = [...(rest.video_links || [])];
        for (let i = 0; i < pendingVideos.length; i++) {
          const url = await uploadToStorage(pendingVideos[i], `clients/${form.unique_id || "unknown"}_vid`);
          videos.push({ title: pendingVideos[i].name, url });
          setUploadProgress(Math.round(((pendingFiles.length + i + 1) / (pendingFiles.length + pendingVideos.length)) * 100));
        }
        rest.video_links = videos;
      } catch (err: any) {
        toast({ title: "Upload failed", description: err.message, variant: "destructive" });
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    onSave(rest);
  };

  if (tab === "packages") {
    return (
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Type</label>
            <select value={form.type || "single"} onChange={(e) => update("type", e.target.value)} className={inputClass}>
              <option value="single">Single Side</option>
              <option value="double">Double Side</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Tier</label>
            <input value={form.tier || ""} onChange={(e) => update("tier", e.target.value)} className={inputClass} placeholder="e.g. Budget" required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Price</label>
            <input value={form.price || ""} onChange={(e) => update("price", e.target.value)} className={inputClass} placeholder="₹50,000" required />
          </div>
          <div>
            <label className={labelClass}>Badge (optional)</label>
            <input value={form.badge || ""} onChange={(e) => update("badge", e.target.value)} className={inputClass} placeholder="Most Popular" />
          </div>
        </div>
        <div>
          <label className={labelClass}>Highlight</label>
          <label className="flex items-center gap-2 font-body text-xs text-secondary-foreground/70 cursor-pointer">
            <input type="checkbox" checked={form.highlight || false} onChange={(e) => update("highlight", e.target.checked)} className="accent-primary" />
            Feature this package
          </label>
        </div>
        <div>
          <label className={labelClass}>Events (one per line)</label>
          <textarea value={(form.events || []).join("\n")} onChange={(e) => update("events", e.target.value.split("\n").filter(Boolean))} className={inputClass} rows={3} placeholder="Wedding Day — 2 Cameras" />
        </div>
        <div>
          <label className={labelClass}>Takeaways (one per line)</label>
          <textarea value={(form.takeaways || []).join("\n")} onChange={(e) => update("takeaways", e.target.value.split("\n").filter(Boolean))} className={inputClass} rows={3} placeholder="Premium Album" />
        </div>
        <div>
          <label className={labelClass}>Gifts (one per line)</label>
          <textarea value={(form.gifts || []).join("\n")} onChange={(e) => update("gifts", e.target.value.split("\n").filter(Boolean))} className={inputClass} rows={2} placeholder="Photo Frames" />
        </div>
        <div>
          <label className={labelClass}>Sort Order</label>
          <input type="number" value={form.sort_order || 0} onChange={(e) => update("sort_order", parseInt(e.target.value))} className={inputClass} />
        </div>
        <FormActions onCancel={onCancel} isEdit={!!item?.id} />
      </form>
    );
  }

  if (tab === "clients") {
    const generateSlug = () => {
      const name = (form.client_name || "client").toLowerCase().replace(/\s+/g, "_");
      const id = `AK${new Date().getFullYear()}_${name}`;
      update("unique_id", id);
    };

    return (
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <label className={labelClass}>Client Name</label>
          <input value={form.client_name || ""} onChange={(e) => update("client_name", e.target.value)} className={inputClass} placeholder="Priya & Arjun" required />
        </div>
        <div>
          <label className={labelClass}>Unique Slug</label>
          <div className="flex gap-2">
            <input value={form.unique_id || ""} onChange={(e) => update("unique_id", e.target.value)} className={inputClass} placeholder="AK2025_priya_arjun" required />
            <button type="button" onClick={generateSlug} className="px-3 py-2 font-body text-[10px] tracking-wider bg-primary text-primary-foreground whitespace-nowrap">
              Generate
            </button>
          </div>
          {form.unique_id && (
            <p className="mt-2 font-body text-[10px] text-secondary-foreground/50">
              Portal Link: <a href={`${window.location.origin}/client/${form.unique_id}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{window.location.origin}/client/{form.unique_id}</a>
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Event Date</label>
            <input type="date" value={form.event_date || ""} onChange={(e) => update("event_date", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Package Tier</label>
            <input value={form.package_tier || ""} onChange={(e) => update("package_tier", e.target.value)} className={inputClass} placeholder="Standard" />
          </div>
        </div>
        <div>
          <label className={labelClass}>Album Photos</label>
          {(form.album_photos || []).length > 0 && (
            <div className="grid grid-cols-4 gap-1 mb-3">
              {(form.album_photos as string[]).map((url, i) => (
                <div key={i} className="aspect-square bg-charcoal-light relative group">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => update("album_photos", (form.album_photos as string[]).filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 w-5 h-5 bg-destructive flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={10} className="text-destructive-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <FileUploadZone
            accept=".jpg,.jpeg,.png,.webp"
            multiple
            maxSizeMB={50}
            onFiles={(files) => setPendingFiles((prev) => [...prev, ...files])}
            subLabel="JPG, PNG, WEBP up to 50MB each"
          />
          {pendingFiles.length > 0 && (
            <div className="mt-2 space-y-1">
              {pendingFiles.map((f, i) => (
                <FilePreview key={i} file={f} onRemove={() => setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))} />
              ))}
            </div>
          )}
          {uploading && <UploadProgress progress={uploadProgress} />}
        </div>
        <div>
          <label className={labelClass}>Video Files</label>
          {(form.video_links || []).length > 0 && (
             <div className="space-y-1 mb-3">
               {(form.video_links as any[]).map((v: any, i: number) => (
                 <div key={i} className="flex justify-between items-center p-2 bg-charcoal-light border border-charcoal-light">
                   <p className="font-body text-xs text-primary truncate">{v.title || v.url}</p>
                   <button type="button" onClick={() => update("video_links", (form.video_links as any[]).filter((_, idx) => idx !== i))} className="text-secondary-foreground/30 hover:text-destructive"><X size={14} /></button>
                 </div>
               ))}
             </div>
          )}
          <FileUploadZone
            accept=".mp4,.mov"
            multiple
            maxSizeMB={2048}
            onFiles={(files) => setPendingVideos((prev) => [...prev, ...files])}
            subLabel="MP4, MOV up to 2GB each"
          />
          {pendingVideos.length > 0 && (
            <div className="mt-2 space-y-1">
              {pendingVideos.map((f, i) => (
                <FilePreview key={i} file={f} onRemove={() => setPendingVideos((prev) => prev.filter((_, idx) => idx !== i))} />
              ))}
            </div>
          )}
        </div>
        <div>
          <label className="flex items-center gap-2 font-body text-xs text-secondary-foreground/70 cursor-pointer">
            <input type="checkbox" checked={form.visible !== false} onChange={(e) => update("visible", e.target.checked)} className="accent-primary" />
            Visible to client
          </label>
        </div>
        <FormActions onCancel={onCancel} isEdit={!!item?.id} uploading={uploading} />
      </form>
    );
  }

  if (tab === "testimonials") {
    return (
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <label className={labelClass}>Quote</label>
          <textarea value={form.quote || ""} onChange={(e) => update("quote", e.target.value)} className={inputClass} rows={3} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Couple</label>
            <input value={form.couple || ""} onChange={(e) => update("couple", e.target.value)} className={inputClass} placeholder="Priya & Arjun" required />
          </div>
          <div>
            <label className={labelClass}>Location</label>
            <input value={form.location || ""} onChange={(e) => update("location", e.target.value)} className={inputClass} placeholder="Thrissur" required />
          </div>
        </div>
        <div>
          <label className={labelClass}>Sort Order</label>
          <input type="number" value={form.sort_order || 0} onChange={(e) => update("sort_order", parseInt(e.target.value))} className={inputClass} />
        </div>
        <FormActions onCancel={onCancel} isEdit={!!item?.id} />
      </form>
    );
  }

  if (tab === "gallery") {
    return (
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Type</label>
            <select value={form.type || "photo"} onChange={(e) => update("type", e.target.value)} className={inputClass}>
              <option value="photo">Photo</option>
              <option value="video">Video</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <select value={form.category || ""} onChange={(e) => update("category", e.target.value)} className={inputClass} required>
              <option value="" disabled>Select category</option>
              {((form.type || "photo") === "video" 
                ? ["Wedding Film", "Highlight Reel", "Pre-Wedding", "Reception"]
                : ["Wedding Ceremony", "Reception", "Pre-Wedding", "Candid", "Family Portraits"]
              ).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass}>Upload File</label>
          {form.url && !pendingFiles.length && (
            <div className="mb-3 p-3 bg-charcoal-light border border-charcoal-light">
              {(form.type || "photo") === "photo" ? (
                <img src={form.url} alt="" className="w-32 h-20 object-cover" />
              ) : (
                <p className="font-body text-xs text-primary truncate">{form.url}</p>
              )}
            </div>
          )}
          <FileUploadZone
            accept={(form.type || "photo") === "photo" ? ".jpg,.jpeg,.png,.webp" : ".mp4,.mov"}
            multiple
            maxSizeMB={(form.type || "photo") === "photo" ? 50 : 2048}
            onFiles={(files) => setPendingFiles((prev) => [...prev, ...files])}
            subLabel={(form.type || "photo") === "photo" ? "JPG, PNG, WEBP up to 50MB" : "MP4, MOV up to 2GB"}
          />
          {pendingFiles.length > 0 && (
            <div className="mt-2 space-y-1">
              {pendingFiles.map((f, i) => (
                <FilePreview key={i} file={f} onRemove={() => setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))} />
              ))}
            </div>
          )}
          {uploading && <UploadProgress progress={uploadProgress} />}
        </div>
        <div>
          <label className={labelClass}>Title (optional)</label>
          <input value={form.title || ""} onChange={(e) => update("title", e.target.value)} className={inputClass} placeholder="Beautiful ceremony shot" />
        </div>
        <div>
          <label className={labelClass}>Sort Order</label>
          <input type="number" value={form.sort_order || 0} onChange={(e) => update("sort_order", parseInt(e.target.value))} className={inputClass} />
        </div>
        <FormActions onCancel={onCancel} isEdit={!!item?.id} uploading={uploading} />
      </form>
    );
  }

  return null;
};

const FormActions = ({ onCancel, isEdit, uploading }: { onCancel: () => void; isEdit: boolean; uploading?: boolean }) => (
  <div className="flex gap-3 pt-2">
    <button
      type="submit"
      disabled={uploading}
      className="font-body text-xs tracking-[0.2em] uppercase px-6 py-3 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
    >
      {uploading ? "Uploading..." : isEdit ? "Update" : "Create"}
    </button>
    <button type="button" onClick={onCancel} className="font-body text-xs tracking-[0.2em] uppercase px-6 py-3 border border-charcoal-light text-secondary-foreground/50 hover:text-secondary-foreground transition-colors">
      Cancel
    </button>
  </div>
);

export default AdminDashboard;
