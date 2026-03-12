import { useState } from "react";
import { Check, Plus, Trash2, ExternalLink, Link } from "lucide-react";
import Input from "../ui/Input.jsx";
import Textarea from "../ui/Textarea.jsx";
import Select from "../ui/Select.jsx";
import Toggle from "../ui/Toggle.jsx";
import Spinner from "../ui/Spinner.jsx";
import {
  PRODUCT_CATEGORIES,
  SKIN_TYPES,
  CONCERNS,
} from "../../constants/skincare.js";

const KNOWN_STORES = [
  "Jumia",
  "Konga",
  "Nectar Beauty Hub",
  "TOS Nigeria",
  "Skin Pop Essentiel",
  "Allure Beauty",
  "HealthPlus",
  "SPAR",
  "Rhema Beauty Shop",
  "Skin Gourmet",
  "Beautyberry",
  "Minimed",
  "Beauty by Daz",
  "Teeka4",
];

function parsePurchaseLinks(initial) {
  if (!initial) return [];
  if (Array.isArray(initial))
    return initial.map((l) => ({
      platform: l.platform || l.store || "",
      url: l.url || "",
      price: l.price != null ? String(l.price) : "",
    }));
  try {
    return JSON.parse(initial).map((l) => ({
      platform: l.platform || "",
      url: l.url || "",
      price: l.price != null ? String(l.price) : "",
    }));
  } catch {
    return [];
  }
}

export default function ProductForm({ initial, onSave, loading }) {
  const [form, setForm] = useState({
    name: "",
    brand: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Moisturizer",
    ingredients: "",
    inStock: true,
    rating: "",
    reviewCount: "",
    isNaturalOrganic: false,
    isFragranceFree: false,
    isHypoallergenic: false,
    isBudgetFriendly: false,
    isLocalBrand: false,
    isFeatured: false,
    adminNotes: "",
    imageUrl: "",
    recommendationTags: "",
    ...initial,
    // Convert any array fields to comma-strings for the text inputs
    ingredients: Array.isArray(initial?.ingredients)
      ? initial.ingredients.join(", ")
      : initial?.ingredients || "",
    recommendationTags: Array.isArray(initial?.recommendationTags)
      ? initial.recommendationTags.join(", ")
      : initial?.recommendationTags || "",
    skinTypes: initial?.skinTypes || [],
    concerns: initial?.concerns || [],
  });

  // Seed links from purchaseLinks, falling back to legacy jumiaUrl/kongaUrl
  const [links, setLinks] = useState(() => {
    const existing = parsePurchaseLinks(initial?.purchaseLinks);
    if (existing.length > 0) return existing;
    const legacy = [];
    if (initial?.jumiaUrl)
      legacy.push({ platform: "Jumia", url: initial.jumiaUrl, price: "" });
    if (initial?.kongaUrl)
      legacy.push({ platform: "Konga", url: initial.kongaUrl, price: "" });
    return legacy;
  });

  const [draft, setDraft] = useState({ platform: "", url: "", price: "" });
  const [suggestions, setSuggestions] = useState([]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const toggleArr = (k, v) =>
    setForm((p) => ({
      ...p,
      [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v],
    }));

  const onPlatformType = (val) => {
    setDraft((p) => ({ ...p, platform: val }));
    setSuggestions(
      val.length > 0
        ? KNOWN_STORES.filter(
            (s) =>
              s.toLowerCase().startsWith(val.toLowerCase()) &&
              s.toLowerCase() !== val.toLowerCase(),
          )
        : [],
    );
  };

  const pickSuggestion = (s) => {
    setDraft((p) => ({ ...p, platform: s }));
    setSuggestions([]);
  };

  const addLink = () => {
    if (!draft.platform.trim() || !draft.url.trim()) return;
    if (links.some((l) => l.url.trim() === draft.url.trim())) return; // dedupe
    setLinks((p) => [
      ...p,
      {
        platform: draft.platform.trim(),
        url: draft.url.trim(),
        price: draft.price.trim(),
      },
    ]);
    setDraft({ platform: "", url: "", price: "" });
    setSuggestions([]);
  };

  const removeLink = (i) => setLinks((p) => p.filter((_, idx) => idx !== i));
  const updateLinkPrice = (i, val) =>
    setLinks((p) => p.map((l, idx) => (idx === i ? { ...l, price: val } : l)));

  const handleSubmit = () => {
    if (!form.name || !form.brand || !form.price || !form.imageUrl) return;
    onSave({
      ...form,
      skinTypes: JSON.stringify(form.skinTypes),
      concerns: JSON.stringify(form.concerns),
      ingredients: (() => {
        const v = form.ingredients;
        if (!v) return "[]";
        if (Array.isArray(v)) return JSON.stringify(v);
        return JSON.stringify(
          v
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        );
      })(),
      recommendationTags: (() => {
        const v = form.recommendationTags;
        if (!v) return "[]";
        if (Array.isArray(v)) return JSON.stringify(v);
        return JSON.stringify(
          v
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        );
      })(),
      purchaseLinks: JSON.stringify(
        links.map((l) => ({
          platform: l.platform,
          url: l.url,
          ...(l.price ? { price: Number(l.price) } : {}),
        })),
      ),
    });
  };

  return (
    <div className="space-y-5">
      {/* Basic info */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Product Name *"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Neutrogena Hydro Boost"
        />
        <Input
          label="Brand *"
          value={form.brand}
          onChange={(e) => set("brand", e.target.value)}
          placeholder="e.g. Neutrogena"
        />
      </div>
      <Textarea
        label="Description"
        value={form.description}
        onChange={(e) => set("description", e.target.value)}
        rows={3}
        placeholder="Product description…"
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Price (₦) *"
          type="number"
          value={form.price}
          onChange={(e) => set("price", e.target.value)}
          placeholder="5000"
        />
        <Input
          label="Original Price (₦)"
          type="number"
          value={form.originalPrice}
          onChange={(e) => set("originalPrice", e.target.value)}
          placeholder="7000"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Category *"
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
        >
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <div className="space-y-1">
          <label
            className="text-xs font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            In Stock
          </label>
          <div className="flex items-center gap-3 mt-2">
            <Toggle
              checked={form.inStock}
              onChange={(v) => set("inStock", v)}
            />
            <span
              className="text-sm font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              {form.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </div>
      </div>

      {/* Skin types */}
      <div className="space-y-2">
        <label
          className="text-xs font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          Skin Types
        </label>
        <div className="flex flex-wrap gap-2">
          {SKIN_TYPES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => toggleArr("skinTypes", st)}
              className={`px-3 py-1 rounded-full text-xs font-light transition-all ${form.skinTypes.includes(st) ? "bg-[#8b7355] text-white" : "bg-[#f0ede8] text-[#5a5450] hover:bg-[#e8e6e3]"}`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Concerns */}
      <div className="space-y-2">
        <label
          className="text-xs font-light"
          style={{ color: "var(--text-secondary)" }}
        >
          Addresses Concerns
        </label>
        <div className="flex flex-wrap gap-2">
          {CONCERNS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleArr("concerns", c)}
              className={`px-3 py-1 rounded-full text-xs font-light transition-all ${form.concerns.includes(c) ? "bg-[#8b7355] text-white" : "bg-[#f0ede8] text-[#5a5450] hover:bg-[#e8e6e3]"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Image URL *"
        value={form.imageUrl}
        onChange={(e) => set("imageUrl", e.target.value)}
        placeholder="https://…"
      />
      <Input
        label="Ingredients (comma-separated)"
        value={form.ingredients}
        onChange={(e) => set("ingredients", e.target.value)}
        placeholder="Niacinamide, Hyaluronic Acid, Ceramides"
      />

      {/* ── Purchase Links ──────────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Link size={13} className="text-[#8b7355]" />
          <label
            className="text-xs font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            Where to Buy — Purchase Links
          </label>
        </div>

        {/* Saved links list */}
        {links.length > 0 && (
          <div className="space-y-2">
            {links.map((link, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-3 rounded-xl border"
                style={{
                  background: "var(--bg-subtle)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-light px-2 py-0.5 rounded-full bg-[#8b7355]/10 text-[#8b7355]">
                      {link.platform}
                    </span>
                    {link.price && (
                      <span
                        className="text-xs font-light"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        ₦{Number(link.price).toLocaleString("en-NG")}
                      </span>
                    )}
                  </div>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#8b7355] hover:underline truncate max-w-xs"
                  >
                    <ExternalLink size={9} />
                    {link.url}
                  </a>
                </div>
                {/* Per-link price override */}
                <input
                  type="number"
                  placeholder="Price ₦"
                  value={link.price}
                  onChange={(e) => updateLinkPrice(i, e.target.value)}
                  className="w-24 px-2 py-1.5 text-xs rounded-lg border font-light focus:outline-none focus:border-[#8b7355]"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  onClick={() => removeLink(i)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 transition-colors flex-shrink-0"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add new link */}
        <div
          className="rounded-xl border-2 border-dashed p-4 space-y-2.5"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="text-xs font-light text-[#8b7355]">
            + Add a store link
          </p>

          {/* Platform name with autocomplete */}
          <div className="relative">
            <input
              type="text"
              placeholder="Store name (e.g. Jumia, Konga, HealthPlus…)"
              value={draft.platform}
              onChange={(e) => onPlatformType(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addLink()}
              className="w-full px-3 py-2 text-sm rounded-lg border font-light focus:outline-none focus:border-[#8b7355] transition-colors"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border)",
                color: "var(--text-primary)",
              }}
            />
            {suggestions.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 z-30 mt-1 rounded-xl shadow-lg border overflow-hidden"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--border)",
                }}
              >
                {suggestions.slice(0, 6).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => pickSuggestion(s)}
                    className="w-full text-left px-3 py-2 text-sm font-light transition-colors hover:bg-[#f8f6f3]"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* URL */}
          <input
            type="url"
            placeholder="Product URL (https://…)"
            value={draft.url}
            onChange={(e) => setDraft((p) => ({ ...p, url: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && addLink()}
            className="w-full px-3 py-2 text-sm rounded-lg border font-light focus:outline-none focus:border-[#8b7355] transition-colors"
            style={{
              background: "var(--bg-surface)",
              borderColor: "var(--border)",
              color: "var(--text-primary)",
            }}
          />

          {/* Price + Add button */}
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Price on this store (optional)"
              value={draft.price}
              onChange={(e) =>
                setDraft((p) => ({ ...p, price: e.target.value }))
              }
              onKeyDown={(e) => e.key === "Enter" && addLink()}
              className="flex-1 px-3 py-2 text-sm rounded-lg border font-light focus:outline-none focus:border-[#8b7355] transition-colors"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="button"
              onClick={addLink}
              disabled={!draft.platform.trim() || !draft.url.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-light text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "var(--brand)" }}
            >
              <Plus size={14} /> Add
            </button>
          </div>
        </div>

        {links.length === 0 && (
          <p
            className="text-xs text-center font-light"
            style={{ color: "var(--text-faint)" }}
          >
            No links yet — customers won't see a "Where to Buy" section
          </p>
        )}
      </div>

      {/* Ratings */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Rating (0–5)"
          type="number"
          step="0.1"
          min="0"
          max="5"
          value={form.rating}
          onChange={(e) => set("rating", e.target.value)}
        />
        <Input
          label="Review Count"
          type="number"
          value={form.reviewCount}
          onChange={(e) => set("reviewCount", e.target.value)}
        />
      </div>

      {/* Flags */}
      <div className="grid grid-cols-2 gap-3">
        {[
          ["Natural/Organic", "isNaturalOrganic"],
          ["Fragrance Free", "isFragranceFree"],
          ["Hypoallergenic", "isHypoallergenic"],
          ["Budget Friendly", "isBudgetFriendly"],
          ["Local Brand", "isLocalBrand"],
          ["Featured", "isFeatured"],
        ].map(([label, key]) => (
          <div
            key={key}
            className="flex items-center justify-between p-3 rounded-xl"
            style={{ background: "var(--bg-subtle)" }}
          >
            <span
              className="text-xs font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              {label}
            </span>
            <Toggle checked={form[key]} onChange={(v) => set(key, v)} />
          </div>
        ))}
      </div>

      <Input
        label="Recommendation Tags (comma-separated)"
        value={form.recommendationTags}
        onChange={(e) => set("recommendationTags", e.target.value)}
        placeholder="brightening, anti-aging, …"
      />
      <Textarea
        label="Admin Notes"
        value={form.adminNotes}
        onChange={(e) => set("adminNotes", e.target.value)}
        rows={2}
        placeholder="Internal notes…"
      />

      <button
        type="button"
        onClick={handleSubmit}
        disabled={
          loading || !form.name || !form.brand || !form.price || !form.imageUrl
        }
        className="w-full py-3 text-white rounded-xl text-sm font-light flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-60"
        style={{ background: "linear-gradient(to right, #8b7355, #6d5a43)" }}
      >
        {loading ? (
          <Spinner size={16} className="text-white" />
        ) : (
          <Check size={16} />
        )}
        Save Product
      </button>
    </div>
  );
}
