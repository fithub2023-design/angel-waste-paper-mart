import { supabase } from '@/lib/supabase';

type RateRow = {
  rate_per_kg: number;
  categories: { name: string; slug: string } | null;
};

export default async function RateCard() {
  const { data: rates } = await supabase
    .from('scrap_rates')
    .select('rate_per_kg, categories(name, slug)')
    .order('rate_per_kg', { ascending: false })
    .returns<RateRow[]>();

  return (
    <section className="px-4 py-12 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-2">Today&apos;s Scrap Rates</h2>
        <p className="text-gray-500 text-center mb-8">Updated daily - Rate per kg</p>
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {rates && rates.length > 0 ? (
            rates.map((rate, i) => (
              <div key={i} className="flex justify-between items-center px-5 py-4">
                <span className="font-medium text-gray-800">{rate.categories?.name}</span>
                <span className="font-bold text-green-700">₹{rate.rate_per_kg}/kg</span>
              </div>
            ))
          ) : (
            <div className="px-5 py-8 text-center text-gray-400">Rates loading... check back soon</div>
          )}
        </div>
      </div>
    </section>
  );
}