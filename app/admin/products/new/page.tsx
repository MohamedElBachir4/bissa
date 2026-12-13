import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";

export default function NewProductPage() {
  return (
    <div>
      <PageHead title={adminCopy.ar.addProduct} />
      <ProductForm />
    </div>
  );
}
