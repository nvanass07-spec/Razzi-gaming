
import { useEffect, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";
import "./Admin.css";

type Section =
  | "games"
  | "series"
  | "projects"
  | "socials"
  | "achievements";

type Tab =
  | "dashboard"
  | "hero"
  | "about"
  | "content"
  | Section
  | "contact"
  | "design"
  | "admins"
  | "settings";

type AdminUser = {
  user_id: string;
};

type Item = {
  id: number;
  name: string;
  image: string;
  link: string;
  description: string;
  section: Section;
  is_published: boolean;
  sort_order: number;
};

type SiteConfig = {
  profile: {
    name: string;
    role: string;
    bio: string;
    location: string;
  };
  about: {
    title: string;
    text: string;
    skills: string;
  };
  contact: {
    title: string;
    text: string;
    email: string;
    button: string;
    link: string;
  };
  content: Record<string, string>;
  design: {
    accent: string;
    background: string;
  };
  sections: Record<string, boolean>;
  seo: {
    title: string;
    description: string;
  };
};

const defaultConfig: SiteConfig = {
  profile: {
    name: "RAZZI21",
    role: "GAMER • CONTENT CREATOR • DEVELOPER",
    bio: "I love gaming, creating digital experiences and building things on the internet. Always learning, always creating.",
    location: "Morocco",
  },
  about: {
    title: "ABOUT ME",
    text: "I'm a gamer, content creator and developer who loves building creative things.",
    skills: "Gaming, Content Creation, Web Development",
  },
  contact: {
    title: "LET'S BUILD SOMETHING GREAT.",
    text: "Have a project or an idea? Let's connect.",
    email: "",
    button: "GET IN TOUCH",
    link: "",
  },
  content: {
    navHome: "HOME",
    navAbout: "ABOUT",
    navGames: "GAMES",
    navSeries: "SERIES",
    navProjects: "PROJECTS",
    navSocials: "SOCIALS",
    navAdmin: "ADMIN ↗",
    heroAvailability: "AVAILABLE FOR NEW PROJECTS",
    heroWelcome: "WELCOME TO MY WORLD",
    heroHeadingPrefix: "I'M",
    heroHeadingSuffix: "AND I CREATE.",
    heroPrimaryButton: "EXPLORE MY WORK ↗",
    heroSecondaryButton: "ABOUT ME",
    heroCircleLabel: "GAMING / CREATIVITY / CODE",
    heroBottomLeft: "01 — INTRODUCTION",
    heroBottomRight: "SCROLL TO DISCOVER ↓",
    aboutEyebrow: "01 / WHO AM I",
    aboutHeading: "ABOUT ME.",
    gamesEyebrow: "02 / MY FAVORITES",
    gamesHeading: "GAMES I PLAY.",
    gamesDescription: "The games I enjoy and the worlds I explore.",
    gameExplore: "EXPLORE GAME",
    gameMore: "MORE",
    gameShowLess: "SHOW LESS",
    gameMoreDescription: "Discover more games...",
    seriesEyebrow: "03 / MY WATCHLIST",
    seriesHeading: "MY SERIES.",
    seriesDescription: "Stories, characters and worlds I enjoy.",
    projectsEyebrow: "04 / WHAT I BUILD",
    projectsHeading: "MY PROJECTS.",
    projectsDescription: "Websites, ideas and digital experiences I've created.",
    projectVisit: "VISIT PROJECT ↗",
    achievementsEyebrow: "05 / MY JOURNEY",
    achievementsHeading: "ACHIEVEMENTS.",
    socialsEyebrow: "06 / FIND ME ONLINE",
    socialsHeading: "LET'S CONNECT.",
    socialsDescription: "Follow my journey and stay connected.",
    contactEyebrow: "07 / GET IN TOUCH",
    contactHeadingSuffix: "SOMETHING GREAT.",
    footerRole: "GAMER. CREATOR. DEVELOPER.",
    footerCopyright: "© 2026 RAZZI21. ALL RIGHTS RESERVED.",
  },
  design: {
    accent: "#ff303b",
    background: "",
  },
  sections: {
    hero: true,
    about: true,
    games: true,
    series: true,
    projects: true,
    achievements: true,
    socials: true,
    contact: true,
  },
  seo: {
    title: "RAZZI21 | Gaming & Creative Portfolio",
    description: "Welcome to the official RAZZI21 portfolio.",
  },
};

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "hero", label: "Hero Section", icon: "🖼️" },
  { id: "about", label: "About Me", icon: "👤" },
  { id: "content", label: "Website Texts", icon: "✏️" },
  { id: "games", label: "Games I Play", icon: "🎮" },
  { id: "series", label: "My Series", icon: "🎬" },
  { id: "projects", label: "Projects", icon: "💻" },
  { id: "socials", label: "Socials", icon: "🌐" },
  { id: "achievements", label: "Achievements", icon: "🏆" },
  { id: "contact", label: "Contact", icon: "✉️" },
  { id: "design", label: "Website Design", icon: "🎨" },
  { id: "admins", label: "Manage Admins", icon: "👥" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

const textFields: { key: string; label: string; group: string }[] = [
  { key: "navHome", label: "Home", group: "Navigation" },
  { key: "navAbout", label: "About", group: "Navigation" },
  { key: "navGames", label: "Games", group: "Navigation" },
  { key: "navSeries", label: "Series", group: "Navigation" },
  { key: "navProjects", label: "Projects", group: "Navigation" },
  { key: "navSocials", label: "Socials", group: "Navigation" },
  { key: "navAdmin", label: "Admin Button", group: "Navigation" },
  { key: "heroAvailability", label: "Availability Text", group: "Hero" },
  { key: "heroWelcome", label: "Welcome Text", group: "Hero" },
  { key: "heroHeadingPrefix", label: "Heading First Part (I'M)", group: "Hero" },
  { key: "heroHeadingSuffix", label: "Heading Second Part (AND I CREATE.)", group: "Hero" },
  { key: "heroPrimaryButton", label: "Main Button", group: "Hero" },
  { key: "heroSecondaryButton", label: "Second Button", group: "Hero" },
  { key: "heroCircleLabel", label: "Circle Label", group: "Hero" },
  { key: "heroBottomLeft", label: "Bottom Left Text", group: "Hero" },
  { key: "heroBottomRight", label: "Bottom Right Text", group: "Hero" },
  { key: "aboutEyebrow", label: "Small Heading", group: "About" },
  { key: "aboutHeading", label: "Main Heading", group: "About" },
  { key: "gamesEyebrow", label: "Small Heading", group: "Games" },
  { key: "gamesHeading", label: "Main Heading", group: "Games" },
  { key: "gamesDescription", label: "Description", group: "Games" },
  { key: "gameExplore", label: "Explore Game Text", group: "Games" },
  { key: "gameMore", label: "More Button", group: "Games" },
  { key: "gameShowLess", label: "Show Less Button", group: "Games" },
  { key: "gameMoreDescription", label: "More Description", group: "Games" },
  { key: "seriesEyebrow", label: "Small Heading", group: "Series" },
  { key: "seriesHeading", label: "Main Heading", group: "Series" },
  { key: "seriesDescription", label: "Description", group: "Series" },
  { key: "projectsEyebrow", label: "Small Heading", group: "Projects" },
  { key: "projectsHeading", label: "Main Heading", group: "Projects" },
  { key: "projectsDescription", label: "Description", group: "Projects" },
  { key: "projectVisit", label: "Visit Project Button", group: "Projects" },
  { key: "achievementsEyebrow", label: "Small Heading", group: "Achievements" },
  { key: "achievementsHeading", label: "Main Heading", group: "Achievements" },
  { key: "socialsEyebrow", label: "Small Heading", group: "Socials" },
  { key: "socialsHeading", label: "Main Heading", group: "Socials" },
  { key: "socialsDescription", label: "Description", group: "Socials" },
  { key: "contactEyebrow", label: "Small Heading", group: "Contact" },
  { key: "contactHeadingSuffix", label: "Second Heading Line", group: "Contact" },
  { key: "footerRole", label: "Footer Subtitle", group: "Footer" },
  { key: "footerCopyright", label: "Copyright Text", group: "Footer" },
];

export default function Admin() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [items, setItems] = useState<Item[]>([]);
  const [config, setConfig] = useState<SiteConfig>(defaultConfig);

  const [heroPhoto, setHeroPhoto] = useState("");
  const [heroZoom, setHeroZoom] = useState(1);
  const [heroX, setHeroX] = useState(50);
  const [heroY, setHeroY] = useState(50);
  const [backgroundImage, setBackgroundImage] = useState("");
  const [gamesVisibleCount, setGamesVisibleCount] = useState(4);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<Item>>({});
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // ADMIN MANAGEMENT
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [newAdminId, setNewAdminId] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  };

  useEffect(() => {
    let active = true;

    const loadAdmin = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData.session?.user;

        if (!user) {
          if (active) setChecking(false);
          return;
        }

        if (active) setCurrentUserId(user.id);

        const { data: admin } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!admin) {
          if (active) setChecking(false);
          return;
        }

        if (active) setAuthorized(true);

        const { data: adminsData, error: adminsError } = await supabase
          .from("admins")
          .select("user_id")
          .order("user_id");

        if (adminsError) {
          notify("Could not load administrators: " + adminsError.message);
        } else if (active && adminsData) {
          setAdminUsers(adminsData as AdminUser[]);
        }

        const { data: itemData } = await supabase
          .from("site_items")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("id", { ascending: true });

        if (active && itemData) {
          setItems(itemData as Item[]);
        }

        const { data: settingsData } = await supabase
          .from("site_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle();

        if (settingsData && active) {
          const settings = settingsData as any;
          const savedConfig = settings.site_config || {};

          setHeroPhoto(settings.hero_photo_url || "");
          setHeroZoom(settings.hero_zoom ?? 1);
          setHeroX(settings.hero_x ?? 50);
          setHeroY(settings.hero_y ?? 50);
          setBackgroundImage(settings.background_image_url || "");
          setGamesVisibleCount(settings.games_visible_count ?? 4);

          setConfig({
            ...defaultConfig,
            ...savedConfig,
            profile: {
              ...defaultConfig.profile,
              ...savedConfig.profile,
            },
            about: {
              ...defaultConfig.about,
              ...savedConfig.about,
            },
            contact: {
              ...defaultConfig.contact,
              ...savedConfig.contact,
            },
            content: {
              ...defaultConfig.content,
              ...savedConfig.content,
            },
            design: {
              ...defaultConfig.design,
              ...savedConfig.design,
            },
            sections: {
              ...defaultConfig.sections,
              ...savedConfig.sections,
            },
            seo: {
              ...defaultConfig.seo,
              ...savedConfig.seo,
            },
          });
        }
      } catch (error) {
        console.error(error);
        notify("Something went wrong while loading Admin.");
      } finally {
        if (active) setChecking(false);
      }
    };

    loadAdmin();

    return () => {
      active = false;
    };
  }, []);

  const saveConfig = async (nextConfig = config) => {
    setSaving(true);

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          site_config: nextConfig,
        } as any,
        { onConflict: "id" }
      );

    setSaving(false);

    if (error) {
      notify("Save failed: " + error.message);
      return;
    }

    notify("Settings saved successfully!");
  };

  const updateConfig = (
    group: keyof SiteConfig,
    field: string,
    value: string | boolean
  ) => {
    setConfig((current) => ({
      ...current,
      [group]: {
        ...(current[group] as any),
        [field]: value,
      },
    }));
  };

  const uploadImage = async (
    file: File,
    folder: string
  ): Promise<string | null> => {
    const extension = file.name.split(".").pop() || "png";
    const fileName = `${folder}/${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("site-assets")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      notify("Upload failed: " + error.message);
      return null;
    }

    const { data } = supabase.storage
      .from("site-assets")
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const saveHero = async () => {
    setSaving(true);

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          hero_photo_url: heroPhoto,
          hero_zoom: heroZoom,
          hero_x: heroX,
          hero_y: heroY,
        },
        { onConflict: "id" }
      );

    setSaving(false);
    notify(error ? error.message : "Hero settings saved!");
  };

  const saveBackground = async () => {
    setSaving(true);

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          background_image_url: backgroundImage,
        },
        { onConflict: "id" }
      );

    setSaving(false);
    notify(error ? error.message : "Website background saved!");
  };

  const saveGamesCount = async () => {
    const safeCount = Math.max(1, Math.min(50, gamesVisibleCount));

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          games_visible_count: safeCount,
        },
        { onConflict: "id" }
      );

    notify(error ? error.message : "Games display settings saved!");
  };

  const addItem = async () => {
    const section = activeTab as Section;

    const { data, error } = await supabase
      .from("site_items")
      .insert({
        name: "New Item",
        image: "",
        link: "",
        description: "",
        section,
        is_published: false,
        sort_order:
          Math.max(
            0,
            ...items
              .filter((item) => item.section === section)
              .map((item) => item.sort_order || 0)
          ) + 1,
      })
      .select()
      .single();

    if (error) {
      notify(error.message);
      return;
    }

    setItems((current) => [...current, data as Item]);
    setEditingId(data.id);
    setDraft(data as Item);
    notify("New draft created!");
  };

  const startEditing = (item: Item) => {
    setEditingId(item.id);
    setDraft({ ...item });
  };

  const updateDraft = (field: keyof Item, value: string | boolean) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const saveItem = async () => {
    if (!editingId) return;

    setSaving(true);

    const { error } = await supabase
      .from("site_items")
      .update({
        name: draft.name || "",
        image: draft.image || "",
        link: draft.link || "",
        description: draft.description || "",
        section: draft.section,
        is_published: Boolean(draft.is_published),
      })
      .eq("id", editingId);

    setSaving(false);

    if (error) {
      notify(error.message);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.id === editingId
          ? ({ ...item, ...draft } as Item)
          : item
      )
    );

    setEditingId(null);
    setDraft({});
    notify("Item saved successfully!");
  };

  const uploadItemImage = async (file: File) => {
    if (!editingId) return;

    setUploading(true);
    const section = draft.section || (activeTab as Section);
    const url = await uploadImage(file, `items/${section}`);
    setUploading(false);

    if (url) {
      updateDraft("image", url);
      notify("Image uploaded!");
    }
  };

  const changePublish = async (item: Item, published: boolean) => {
    const { error } = await supabase
      .from("site_items")
      .update({ is_published: published })
      .eq("id", item.id);

    if (error) {
      notify(error.message);
      return;
    }

    setItems((current) =>
      current.map((entry) =>
        entry.id === item.id
          ? { ...entry, is_published: published }
          : entry
      )
    );

    notify(published ? "Item published!" : "Item unpublished!");
  };

  const deleteItem = async (item: Item) => {
    if (!window.confirm(`Delete "${item.name}" permanently?`)) return;

    const { error } = await supabase
      .from("site_items")
      .delete()
      .eq("id", item.id);

    if (error) {
      notify(error.message);
      return;
    }

    setItems((current) =>
      current.filter((entry) => entry.id !== item.id)
    );

    if (editingId === item.id) setEditingId(null);
    notify("Item deleted.");
  };

  const moveItem = async (item: Item, direction: -1 | 1) => {
    const group = items
      .filter((entry) => entry.section === item.section)
      .sort((a, b) => a.sort_order - b.sort_order);

    const index = group.findIndex((entry) => entry.id === item.id);
    const target = group[index + direction];

    if (!target) return;

    const firstOrder = item.sort_order;
    const secondOrder = target.sort_order;

    const { error } = await supabase
      .from("site_items")
      .update({ sort_order: secondOrder })
      .eq("id", item.id);

    if (error) {
      notify(error.message);
      return;
    }

    const { error: secondError } = await supabase
      .from("site_items")
      .update({ sort_order: firstOrder })
      .eq("id", target.id);

    if (secondError) {
      notify(secondError.message);
      return;
    }

    setItems((current) =>
      current.map((entry) => {
        if (entry.id === item.id) {
          return { ...entry, sort_order: secondOrder };
        }
        if (entry.id === target.id) {
          return { ...entry, sort_order: firstOrder };
        }
        return entry;
      })
    );
  };

  // ADD ANOTHER ADMIN
  const addAdmin = async () => {
    const userId = newAdminId.trim();

    if (!userId) {
      notify("Please enter the user's UUID.");
      return;
    }

    if (adminUsers.some((admin) => admin.user_id === userId)) {
      notify("This user is already an administrator.");
      return;
    }

    const { error } = await supabase
      .from("admins")
      .insert({ user_id: userId });

    if (error) {
      notify("Could not add admin: " + error.message);
      return;
    }

    setAdminUsers((current) => [...current, { user_id: userId }]);
    setNewAdminId("");
    notify("New administrator added successfully!");
  };

  // REMOVE ANOTHER ADMIN
  const removeAdmin = async (userId: string) => {
    if (userId === currentUserId) {
      notify("You cannot remove your own admin account here.");
      return;
    }

    if (!window.confirm("Are you sure you want to remove this administrator?")) {
      return;
    }

    const { error } = await supabase
      .from("admins")
      .delete()
      .eq("user_id", userId);

    if (error) {
      notify("Could not remove admin: " + error.message);
      return;
    }

    setAdminUsers((current) =>
      current.filter((admin) => admin.user_id !== userId)
    );

    notify("Administrator removed successfully!");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };
  const handleAdminKeyDown = async (
    event: KeyboardEvent<HTMLElement>
  ) => {
    if (event.key !== "Enter" || event.repeat) return;

    const target = event.target;

    if (
      !(target instanceof HTMLInputElement) &&
      !(target instanceof HTMLTextAreaElement)
    ) {
      return;
    }

    if (target instanceof HTMLTextAreaElement) {
      if (!event.ctrlKey && !event.metaKey) return;
    } else {
      const ignoredTypes = [
        "checkbox",
        "radio",
        "file",
        "range",
        "color",
        "button",
        "submit",
      ];

      if (ignoredTypes.includes(target.type)) return;
    }

    event.preventDefault();

    if (saving || uploading) return;

    if (
      editingId !== null &&
      ["games", "series", "projects", "socials", "achievements"].includes(activeTab)
    ) {
      await saveItem();
      return;
    }

    if (activeTab === "hero") {
      await saveConfig();
      await saveHero();
      return;
    }

    if (activeTab === "design") {
      await saveConfig();
      await saveBackground();
      return;
    }

    if (activeTab === "admins") {
      await addAdmin();
      return;
    }

    if (
      (activeTab === "settings" || activeTab === "games") &&
      target instanceof HTMLInputElement &&
      target.type === "number"
    ) {
      await saveGamesCount();
      return;
    }

    if (
      ["about", "content", "contact", "settings"].includes(activeTab)
    ) {
      await saveConfig();
    }
  };


  const sectionItems = items
    .filter((item) => item.section === activeTab)
    .filter((item) =>
      `${item.name} ${item.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => a.sort_order - b.sort_order);

  const publishedCount = items.filter((item) => item.is_published).length;
  const draftCount = items.filter((item) => !item.is_published).length;

  if (checking) {
    return (
      <div className="pro-login">
        <div className="pro-login-card">
          <div className="login-logo">RAZZI<span>21</span></div>
          <p>Checking access...</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="pro-login">
        <div className="login-glow" />
        <div className="pro-login-card">
          <div className="login-logo">RAZZI<span>21</span></div>
          <div className="login-tag">ADMIN ACCESS</div>
          <h2>Access Restricted</h2>
          <p>You need an administrator account to access this area.</p>
          <Link to="/login" className="pro-add-button">
            GO TO LOGIN
          </Link>
          <Link to="/" className="login-footer">
            Back to website
          </Link>
        </div>
      </div>
    );
  }

  const currentTitle =
    tabs.find((tab) => tab.id === activeTab)?.label || "Dashboard";

  return (
    <div className="pro-admin">
      <aside className="pro-sidebar">
        <Link to="/" className="pro-brand">
          RAZZI<span>21</span>
          <small>CONTROL CENTER</small>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="pro-navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? "selected" : ""}`}
              onClick={() => {
                setActiveTab(tab.id);
                setEditingId(null);
                setSearch("");
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {tab.id === "games" && (
                <b>{items.filter((item) => item.section === "games").length}</b>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to="/" className="nav-item">
            <span>↗</span> View Website
          </Link>

          <div className="admin-user">
            <div className="user-avatar">R</div>
            <div>
              <strong>RAZZI21</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button className="logout-button" onClick={signOut}>
            ↪ Sign Out
          </button>
        </div>
      </aside>

      <main className="pro-content" onKeyDown={handleAdminKeyDown}>
        <header className="pro-topbar">
          <div>
            <div className="welcome-label">RAZZI21 / ADMIN</div>
            <h1>{currentTitle}</h1>
          </div>
          <Link to="/" className="view-site-button">VIEW WEBSITE ↗</Link>
        </header>

        {message && <div className="save-message">{message}</div>}

        {activeTab === "dashboard" && (
          <>
            <section className="welcome-panel">
              <div>
                <div className="welcome-label">WELCOME BACK</div>
                <h2>Your website, your control.</h2>
                <p>Manage your content and customize your portfolio from one place.</p>
              </div>
              <div className="dashboard-mark">R<span>21</span></div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>🎮</span>
                <small>TOTAL ITEMS</small>
                <strong>{items.length}</strong>
              </div>
              <div className="stat-card">
                <span>🟢</span>
                <small>PUBLISHED</small>
                <strong>{publishedCount}</strong>
              </div>
              <div className="stat-card">
                <span>📝</span>
                <small>DRAFTS</small>
                <strong>{draftCount}</strong>
              </div>
              <div className="stat-card">
                <span>🌐</span>
                <small>CONTENT SECTIONS</small>
                <strong>8</strong>
              </div>
            </section>

            <section className="manager-section">
              <div className="manager-heading">
                <div>
                  <div className="welcome-label">QUICK ACCESS</div>
                  <h2>Manage your website</h2>
                </div>
              </div>
              <div className="quick-actions-grid">
                {tabs.filter((tab) => tab.id !== "dashboard").map((tab) => (
                  <button
                    key={tab.id}
                    className="quick-action-card"
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span>{tab.icon}</span>
                    <strong>{tab.label}</strong>
                    <small>Manage section ↗</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="manager-section">
              <div className="manager-heading">
                <div>
                  <div className="welcome-label">CONTENT OVERVIEW</div>
                  <h2>Recently added items</h2>
                </div>
              </div>
              <div className="recent-items-list">
                {items.slice(0, 5).map((item) => (
                  <div className="recent-item" key={item.id}>
                    <div className="recent-item-image">
                      {item.image ? <img src={item.image} alt="" /> : "▧"}
                    </div>
                    <div className="recent-item-info">
                      <strong>{item.name}</strong>
                      <small>{item.section}</small>
                    </div>
                    <span className={item.is_published ? "status-published" : "status-draft"}>
                      {item.is_published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </div>
                ))}
                {items.length === 0 && <p>No content added yet.</p>}
              </div>
            </section>
          </>
        )}

        {activeTab === "hero" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">HOMEPAGE</div>
                <h2>Hero Section</h2>
                <p>Change your main profile information and hero photo.</p>
              </div>
            </div>

            <div className="admin-form-grid">
              <label>
                Display Name
                <input
                  value={config.profile.name}
                  onChange={(e) => updateConfig("profile", "name", e.target.value)}
                />
              </label>
              <label>
                Role / Subtitle
                <input
                  value={config.profile.role}
                  onChange={(e) => updateConfig("profile", "role", e.target.value)}
                />
              </label>
              <label>
                Location
                <input
                  value={config.profile.location}
                  onChange={(e) => updateConfig("profile", "location", e.target.value)}
                />
              </label>
              <label className="full-field">
                Hero Description
                <textarea
                  value={config.profile.bio}
                  onChange={(e) => updateConfig("profile", "bio", e.target.value)}
                />
              </label>
            </div>

            <div className="manager-heading">
              <div>
                <h2>Profile Photo</h2>
                <p>Upload your image and adjust its zoom and position.</p>
              </div>
            </div>

            <div className="hero-preview">
              {heroPhoto ? (
                <img
                  src={heroPhoto}
                  alt="Hero preview"
                  style={{
                    transform: `scale(${heroZoom})`,
                    objectPosition: `${heroX}% ${heroY}%`,
                  }}
                />
              ) : (
                <div className="image-placeholder">UPLOAD HERO PHOTO</div>
              )}
            </div>

            <label className="upload-control">
              Upload Hero Photo
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  const url = await uploadImage(file, "hero");
                  setUploading(false);
                  if (url) setHeroPhoto(url);
                }}
              />
            </label>

            <div className="admin-form-grid">
              <label>
                Zoom: {heroZoom.toFixed(1)}x
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.1"
                  value={heroZoom}
                  onChange={(e) => setHeroZoom(Number(e.target.value))}
                />
              </label>
              <label>
                Horizontal Position: {heroX}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={heroX}
                  onChange={(e) => setHeroX(Number(e.target.value))}
                />
              </label>
              <label>
                Vertical Position: {heroY}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={heroY}
                  onChange={(e) => setHeroY(Number(e.target.value))}
                />
              </label>
            </div>

            <button className="pro-add-button" onClick={async () => {
              await saveConfig();
              await saveHero();
            }} disabled={saving || uploading}>
              {saving ? "SAVING..." : "SAVE HERO CHANGES"}
            </button>
          </section>
        )}

        {activeTab === "about" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">PROFILE CONTENT</div>
                <h2>About Me</h2>
              </div>
            </div>
            <div className="admin-form-grid">
              <label>
                Section Title
                <input
                  value={config.about.title}
                  onChange={(e) => updateConfig("about", "title", e.target.value)}
                />
              </label>
              <label>
                Skills (separate with commas)
                <input
                  value={config.about.skills}
                  onChange={(e) => updateConfig("about", "skills", e.target.value)}
                />
              </label>
              <label className="full-field">
                About Description
                <textarea
                  value={config.about.text}
                  onChange={(e) => updateConfig("about", "text", e.target.value)}
                />
              </label>
            </div>
            <button className="pro-add-button" onClick={() => saveConfig()} disabled={saving}>
              SAVE ABOUT CHANGES
            </button>
          </section>
        )}

        {activeTab === "content" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">FULL WEBSITE CUSTOMIZATION</div>
                <h2>Website Texts</h2>
                <p>Edit the text, titles, descriptions and buttons displayed on your website.</p>
              </div>
            </div>

            {Array.from(new Set(textFields.map((field) => field.group))).map((group) => (
              <div className="manager-section" key={group}>
                <div className="manager-heading">
                  <div>
                    <div className="welcome-label">EDIT WEBSITE</div>
                    <h2>{group}</h2>
                  </div>
                </div>

                <div className="admin-form-grid">
                  {textFields
                    .filter((field) => field.group === group)
                    .map((field) => (
                      <label key={field.key}>
                        {field.label}
                        <input
                          value={config.content[field.key] ?? ""}
                          onChange={(e) =>
                            updateConfig("content", field.key, e.target.value)
                          }
                        />
                      </label>
                    ))}
                </div>
              </div>
            ))}

            <button
              className="pro-add-button"
              onClick={() => saveConfig()}
              disabled={saving}
            >
              {saving ? "SAVING..." : "SAVE ALL WEBSITE TEXTS"}
            </button>
          </section>
        )}

        {activeTab === "contact" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">GET IN TOUCH</div>
                <h2>Contact Section</h2>
              </div>
            </div>
            <div className="admin-form-grid">
              <label>
                Contact Title
                <input
                  value={config.contact.title}
                  onChange={(e) => updateConfig("contact", "title", e.target.value)}
                />
              </label>
              <label>
                Button Text
                <input
                  value={config.contact.button}
                  onChange={(e) => updateConfig("contact", "button", e.target.value)}
                />
              </label>
              <label>
                Contact Email
                <input
                  type="email"
                  value={config.contact.email}
                  onChange={(e) => updateConfig("contact", "email", e.target.value)}
                />
              </label>
              <label>
                Button Link
                <input
                  value={config.contact.link}
                  onChange={(e) => updateConfig("contact", "link", e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label className="full-field">
                Contact Description
                <textarea
                  value={config.contact.text}
                  onChange={(e) => updateConfig("contact", "text", e.target.value)}
                />
              </label>
            </div>
            <button className="pro-add-button" onClick={() => saveConfig()} disabled={saving}>
              SAVE CONTACT CHANGES
            </button>
          </section>
        )}

        {activeTab === "design" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">CUSTOMIZATION</div>
                <h2>Website Design</h2>
                <p>Customize your website background and accent color.</p>
              </div>
            </div>

            <div className="background-preview">
              {backgroundImage ? (
                <img src={backgroundImage} alt="Website background preview" />
              ) : (
                <div className="image-placeholder">NO BACKGROUND IMAGE</div>
              )}
              <div className="background-preview-overlay">WEBSITE BACKGROUND</div>
            </div>

            <label className="upload-control">
              Upload Background Image
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  const url = await uploadImage(file, "background");
                  setUploading(false);
                  if (url) setBackgroundImage(url);
                }}
              />
            </label>

            <label className="admin-color-field">
              Accent Color
              <input
                type="color"
                value={config.design.accent}
                onChange={(e) => updateConfig("design", "accent", e.target.value)}
              />
            </label>

            <div className="admin-action-row">
              <button className="pro-add-button" onClick={async () => {
                await saveConfig();
                await saveBackground();
              }} disabled={saving || uploading}>
                SAVE DESIGN
              </button>
              <button
                className="delete-button"
                onClick={() => setBackgroundImage("")}
              >
                REMOVE BACKGROUND
              </button>
            </div>
          </section>
        )}

        {/* MANAGE ADMINS */}
        {activeTab === "admins" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">ACCESS CONTROL</div>
                <h2>Manage Admins</h2>
                <p>Add trusted people who can manage your website with you.</p>
              </div>
            </div>

            <div className="admin-form-grid">
              <label className="full-field">
                Supabase User ID (UUID)
                <input
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                  placeholder="Paste the user's UUID here..."
                />
              </label>
            </div>

            <button className="pro-add-button" onClick={addAdmin}>
              + ADD ADMIN
            </button>

            <div className="manager-heading" style={{ marginTop: 35 }}>
              <div>
                <div className="welcome-label">TEAM MEMBERS</div>
                <h2>Administrators ({adminUsers.length})</h2>
              </div>
            </div>

            <div className="recent-items-list">
              {adminUsers.map((admin, index) => (
                <div className="recent-item" key={admin.user_id}>
                  <div className="user-avatar">
                    {admin.user_id === currentUserId ? "R" : "A"}
                  </div>

                  <div className="recent-item-info">
                    <strong>
                      {admin.user_id === currentUserId
                        ? "You — Current Admin"
                        : `Administrator ${index + 1}`}
                    </strong>
                    <small>{admin.user_id}</small>
                  </div>

                  {admin.user_id === currentUserId ? (
                    <span className="status-published">YOU</span>
                  ) : (
                    <button
                      className="delete-button"
                      onClick={() => removeAdmin(admin.user_id)}
                    >
                      REMOVE
                    </button>
                  )}
                </div>
              ))}

              {adminUsers.length === 0 && (
                <p>No administrators found.</p>
              )}
            </div>

            <p style={{ marginTop: 20 }}>
              To add someone, open Supabase → Authentication → Users,
              copy their User UID and paste it above.
            </p>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">SITE CONFIGURATION</div>
                <h2>Website Settings</h2>
              </div>
            </div>

            <h3 className="settings-subtitle">Homepage Sections</h3>
            <p>Choose which sections should be visible on your website.</p>

            <div className="settings-section-list">
              {Object.entries(config.sections).map(([key, visible]) => (
                <label className="settings-toggle-row" key={key}>
                  <span>
                    <strong>{key.charAt(0).toUpperCase() + key.slice(1)}</strong>
                    <small>Show or hide this section on the homepage</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={visible}
                    onChange={(e) => updateConfig("sections", key, e.target.checked)}
                  />
                </label>
              ))}
            </div>

            <h3 className="settings-subtitle">Games Display</h3>
            <label>
              Number of games shown before MORE
              <input
                type="number"
                min="1"
                max="50"
                value={gamesVisibleCount}
                onChange={(e) => setGamesVisibleCount(Number(e.target.value))}
              />
            </label>
            <button className="secondary-save-button" onClick={saveGamesCount}>
              SAVE GAMES DISPLAY
            </button>

            <h3 className="settings-subtitle">SEO Settings</h3>
            <div className="admin-form-grid">
              <label className="full-field">
                Website Title
                <input
                  value={config.seo.title}
                  onChange={(e) => updateConfig("seo", "title", e.target.value)}
                />
              </label>
              <label className="full-field">
                Meta Description
                <textarea
                  value={config.seo.description}
                  onChange={(e) => updateConfig("seo", "description", e.target.value)}
                />
              </label>
            </div>

            <button className="pro-add-button" onClick={() => saveConfig()} disabled={saving}>
              {saving ? "SAVING..." : "SAVE ALL SETTINGS"}
            </button>
          </section>
        )}

        {(["games", "series", "projects", "socials", "achievements"] as Section[]).includes(activeTab as Section) && (
          <section className="manager-section">
            <div className="manager-heading">
              <div>
                <div className="welcome-label">CONTENT MANAGEMENT</div>
                <h2>{currentTitle}</h2>
                <p>Add, edit, publish, reorder or remove content.</p>
              </div>
              <button className="pro-add-button" onClick={addItem}>
                + ADD NEW
              </button>
            </div>

            {activeTab === "games" && (
              <div className="games-admin-settings">
                <div>
                  <strong>Games visible before MORE</strong>
                  <small>Set how many games appear before the visitor expands the list.</small>
                </div>
                <div className="games-admin-count">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={gamesVisibleCount}
                    onChange={(e) => setGamesVisibleCount(Number(e.target.value))}
                  />
                  <button onClick={saveGamesCount}>SAVE</button>
                </div>
              </div>
            )}

            <div className="manager-toolbar">
              <input
                className="search-box"
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="item-count">{sectionItems.length} ITEMS</span>
            </div>

            <div className="pro-items-grid">
              {sectionItems.map((item, index) => (
                <article className="pro-item-card" key={item.id}>
                  {editingId === item.id ? (
                    <div className="item-editor">
                      <label>
                        Name
                        <input
                          value={String(draft.name || "")}
                          onChange={(e) => updateDraft("name", e.target.value)}
                        />
                      </label>
                      <label>
                        Image URL
                        <input
                          value={String(draft.image || "")}
                          onChange={(e) => updateDraft("image", e.target.value)}
                          placeholder="Image URL or upload below"
                        />
                      </label>
                      <label className="upload-control">
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadItemImage(file);
                          }}
                        />
                      </label>
                      {draft.image && (
                        <img className="editor-image-preview" src={String(draft.image)} alt="Preview" />
                      )}
                      <label>
                        Link
                        <input
                          value={String(draft.link || "")}
                          onChange={(e) => updateDraft("link", e.target.value)}
                        />
                      </label>
                      <label>
                        Description
                        <textarea
                          value={String(draft.description || "")}
                          onChange={(e) => updateDraft("description", e.target.value)}
                        />
                      </label>
                      <label className="settings-toggle-row">
                        <span>Published</span>
                        <input
                          type="checkbox"
                          checked={Boolean(draft.is_published)}
                          onChange={(e) => updateDraft("is_published", e.target.checked)}
                        />
                      </label>
                      <div className="item-actions">
                        <button className="publish-button" onClick={saveItem} disabled={saving || uploading}>
                          {saving ? "SAVING..." : "SAVE ITEM"}
                        </button>
                        <button className="cancel-edit-button" onClick={() => setEditingId(null)}>
                          CANCEL
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="item-image">
                        {item.image ? (
                          <img src={item.image} alt={item.name} />
                        ) : (
                          <div className="image-placeholder">NO IMAGE</div>
                        )}
                        <span className={item.is_published ? "status-published" : "status-draft"}>
                          {item.is_published ? "PUBLISHED" : "DRAFT"}
                        </span>
                      </div>
                      <div className="saved-item-info">
                        <h3>{item.name}</h3>
                        <p>{item.description || "No description added."}</p>
                      </div>
                      <div className="saved-item-actions">
                        <div className="game-order-actions">
                          <button
                            className="game-order-button"
                            disabled={index === 0}
                            onClick={() => moveItem(item, -1)}
                          >
                            ↑
                          </button>
                          <button
                            className="game-order-button"
                            disabled={index === sectionItems.length - 1}
                            onClick={() => moveItem(item, 1)}
                          >
                            ↓
                          </button>
                        </div>
                        <button className="edit-button" onClick={() => startEditing(item)}>
                          EDIT
                        </button>
                        {item.is_published ? (
                          <button className="unpublish-button" onClick={() => changePublish(item, false)}>
                            HIDE
                          </button>
                        ) : (
                          <button className="publish-button" onClick={() => changePublish(item, true)}>
                            PUBLISH
                          </button>
                        )}
                        <button className="delete-button" onClick={() => deleteItem(item)}>
                          DELETE
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}

              {sectionItems.length === 0 && (
                <div className="empty-state">
                  <span>▧</span>
                  <h3>No items found</h3>
                  <p>Add your first item to this section.</p>
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="pro-footer">
          RAZZI21 CONTROL CENTER <span>•</span> WEBSITE MANAGEMENT
        </footer>
      </main>
    </div>
  );
}
