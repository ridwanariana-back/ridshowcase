import { CATEGORIES, CATEGORY_LABELS_ID } from '@/lib/categories';

// Dropdown kategori untuk form admin (tambah/edit proyek).
export default function CategorySelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <div>
      <label
        htmlFor="category"
        className="block text-xs font-semibold text-slate-400 uppercase mb-2"
      >
        Kategori
      </label>
      <select
        id="category"
        name="category"
        defaultValue={defaultValue ?? 'company-profile'}
        required
        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition"
      >
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {CATEGORY_LABELS_ID[cat]}
          </option>
        ))}
      </select>
    </div>
  );
}
