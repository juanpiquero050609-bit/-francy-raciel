import { db } from "@/lib/db";
import { getStoreSettings } from "@/lib/settings";
import { CouponManager } from "@/components/admin/coupon-manager";

export const metadata = { title: "Cupones" };

export default async function AdminCoupons() {
  const [coupons, settings] = await Promise.all([
    db.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    getStoreSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Cupones y promociones</h1>
        <p className="text-sm text-gray-500">Crea descuentos por porcentaje o monto fijo.</p>
      </div>
      <CouponManager coupons={coupons} currency={settings.currency} />
    </div>
  );
}
