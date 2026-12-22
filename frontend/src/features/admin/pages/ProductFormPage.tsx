import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { parseApiError } from "../../../lib/apiClient";
import type { Product } from "../../storefront/types/product.types";
import { adminProductsService } from "../services/adminProducts.service";
import "./ProductFormPage.css";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGES = 5;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

interface ProductFormValues {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  costPrice: string;
  stock: string;
}

interface SpecificationRow {
  key: string;
  value: string;
}

type FormErrors = Partial<Record<keyof ProductFormValues | "sizes" | "colors" | "images" | "specifications", string>>;

const EMPTY_FORM: ProductFormValues = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  price: "",
  compareAtPrice: "",
  costPrice: "",
  stock: "0",
};

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function numberOrNull(value: string) {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isInteger(number) ? number : NaN;
}

function productToForm(product: Product): ProductFormValues {
  return {
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription ?? "",
    description: "",
    price: String(product.price),
    compareAtPrice: product.compareAtPrice == null ? "" : String(product.compareAtPrice),
    costPrice: "",
    stock: String(product.stock),
  };
}

function productFromLocation(state: unknown): Product | null {
  if (!state || typeof state !== "object" || !("product" in state)) return null;
  const product = (state as { product?: unknown }).product;
  return product && typeof product === "object" && "id" in product ? product as Product : null;
}

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const stateProduct = productFromLocation(location.state);
  const [loadedProduct, setLoadedProduct] = useState<Product | null>(stateProduct);
  const [form, setForm] = useState<ProductFormValues>(stateProduct ? productToForm(stateProduct) : EMPTY_FORM);
  const [initializedId, setInitializedId] = useState(stateProduct?.id ?? "");
  const [slugWasEdited, setSlugWasEdited] = useState(isEditing);
  const [sizes, setSizes] = useState<string[]>(stateProduct?.sizes ?? []);
  const [colors, setColors] = useState<string[]>(stateProduct?.colors ?? []);
  const [colorInput, setColorInput] = useState("");
  const [specifications, setSpecifications] = useState<SpecificationRow[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: adminProductsService.getProducts,
    enabled: isEditing && !loadedProduct,
    retry: false,
  });

  useEffect(() => {
    document.title = isEditing ? "Edit product — Veyora Admin" : "Add product — Veyora Admin";
  }, [isEditing]);

  useEffect(() => {
    if (!id || initializedId === id) return;
    const foundProduct = productsQuery.data?.find((product) => product.id === id);
    if (foundProduct) {
      setLoadedProduct(foundProduct);
      setForm(productToForm(foundProduct));
      setSizes(foundProduct.sizes);
      setColors(foundProduct.colors);
      setInitializedId(id);
    }
  }, [id, initializedId, productsQuery.data]);

  useEffect(() => {
    const objectUrls = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(objectUrls);
    return () => objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
  }, [files]);

  const existingImages = loadedProduct?.images ?? [];
  const isProductMissing = isEditing && !loadedProduct && !productsQuery.isPending && !productsQuery.isError;
  const isLoadingProduct = isEditing && !loadedProduct && productsQuery.isPending;

  const updateField = (field: keyof ProductFormValues, value: string) => {
    setForm((current) => {
      if (field === "name" && !isEditing && !slugWasEdited) {
        return { ...current, name: value, slug: slugify(value) };
      }
      return { ...current, [field]: value };
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  };

  const toggleSize = (size: string) => {
    setSizes((current) => current.includes(size) ? current.filter((item) => item !== size) : [...current, size]);
    setErrors((current) => ({ ...current, sizes: undefined }));
  };

  const addColor = () => {
    const nextColor = colorInput.trim();
    if (!nextColor) return;
    if (!colors.some((color) => color.toLocaleLowerCase() === nextColor.toLocaleLowerCase())) {
      setColors((current) => [...current, nextColor]);
    }
    setColorInput("");
    setErrors((current) => ({ ...current, colors: undefined }));
  };

  const chooseImages = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    const nextFiles = Array.from(selectedFiles);
    if (nextFiles.length > MAX_IMAGES) {
      setErrors((current) => ({ ...current, images: `Choose no more than ${MAX_IMAGES} images.` }));
      return;
    }
    const invalidType = nextFiles.find((file) => !IMAGE_TYPES.includes(file.type));
    if (invalidType) {
      setErrors((current) => ({ ...current, images: "Images must be JPG, PNG, or WEBP files." }));
      return;
    }
    const oversized = nextFiles.find((file) => file.size > MAX_IMAGE_BYTES);
    if (oversized) {
      setErrors((current) => ({ ...current, images: "Each image must be 10 MB or smaller." }));
      return;
    }
    setFiles(nextFiles);
    setErrors((current) => ({ ...current, images: undefined }));
  };

  const payloadSpecifications = useMemo(() => {
    const result: Record<string, string> = {};
    for (const row of specifications) {
      const key = row.key.trim();
      const value = row.value.trim();
      if (key && value) result[key] = value;
    }
    return result;
  }, [specifications]);

  const validateForm = () => {
    const nextErrors: FormErrors = {};
    const name = form.name.trim();
    const slug = form.slug.trim();
    const price = numberOrNull(form.price);
    const compareAtPrice = numberOrNull(form.compareAtPrice);
    const costPrice = numberOrNull(form.costPrice);
    const stock = numberOrNull(form.stock);

    if (name.length < 3 || name.length > 100) nextErrors.name = "Enter a product name between 3 and 100 characters.";
    if (slug.length < 3 || slug.length > 150 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      nextErrors.slug = "Use lowercase letters, numbers, and single hyphens.";
    }
    if (!isEditing && form.description.trim().length < 10) nextErrors.description = "Description must be at least 10 characters.";
    if (isEditing && form.description.trim() && form.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters.";
    }
    if (form.shortDescription.length > 300) nextErrors.shortDescription = "Short description must be 300 characters or fewer.";
    if (price === null || Number.isNaN(price) || price < 1) nextErrors.price = "Enter a whole number of at least 1.";
    if (compareAtPrice !== null && (Number.isNaN(compareAtPrice) || compareAtPrice < 1)) {
      nextErrors.compareAtPrice = "Enter a whole number of at least 1.";
    } else if (compareAtPrice !== null && price !== null && compareAtPrice < price) {
      nextErrors.compareAtPrice = "Compare-at price must be at least the product price.";
    }
    if (!isEditing && (costPrice === null || Number.isNaN(costPrice) || costPrice < 0)) {
      nextErrors.costPrice = "Enter a whole number of 0 or more.";
    }
    if (isEditing && form.costPrice.trim() && (costPrice === null || Number.isNaN(costPrice) || costPrice < 0)) {
      nextErrors.costPrice = "Enter a whole number of 0 or more.";
    }
    if (stock === null || Number.isNaN(stock) || stock < 0) nextErrors.stock = "Enter a whole number of 0 or more.";
    if (!sizes.length) nextErrors.sizes = "Select at least one size.";
    if (!colors.length) nextErrors.colors = "Add at least one colour.";
    if (!isEditing && !files.length) nextErrors.images = "Add at least one product image.";
    if (files.length > MAX_IMAGES) nextErrors.images = `Choose no more than ${MAX_IMAGES} images.`;
    if (specifications.some((row) => Boolean(row.key.trim()) !== Boolean(row.value.trim()))) {
      nextErrors.specifications = "Complete both the name and value for each specification.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!validateForm()) {
      setFormError("Review the highlighted fields and try again.");
      return;
    }

    const original = loadedProduct;
    const data: Record<string, unknown> = {};
    const name = form.name.trim();
    const slug = form.slug.trim();
    const shortDescription = form.shortDescription.trim();
    const description = form.description.trim();
    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice.trim() ? Number(form.compareAtPrice) : null;
    const costPrice = form.costPrice.trim() ? Number(form.costPrice) : null;
    const stock = Number(form.stock);

    if (!isEditing || name !== original?.name) data.name = name;
    if (!isEditing || slug !== original?.slug) data.slug = slug;
    if (!isEditing || shortDescription !== (original?.shortDescription ?? "")) data.shortDescription = shortDescription;
    if (!isEditing || price !== original?.price) data.price = price;
    if (!isEditing || compareAtPrice !== original?.compareAtPrice) data.compareAtPrice = compareAtPrice;
    if (!isEditing || stock !== original?.stock) data.stock = stock;
    if (!isEditing || JSON.stringify(sizes) !== JSON.stringify(original?.sizes ?? [])) data.sizes = sizes;
    if (!isEditing || JSON.stringify(colors) !== JSON.stringify(original?.colors ?? [])) data.colors = colors;
    if (!isEditing || description) {
      if (description) data.description = description;
    }
    if (costPrice !== null) data.costPrice = costPrice;
    if (Object.keys(payloadSpecifications).length) data.specifications = payloadSpecifications;

    if (isEditing && !files.length && !Object.keys(data).length) {
      setFormError("Change at least one field before saving.");
      return;
    }
    if (isEditing && files.length && data.compareAtPrice === null) {
      setFormError("Save the comparison price change first, then replace the images.");
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing && id) {
        const updatePayload: Record<string, unknown> | FormData = files.length
          ? toFormData(data, files)
          : data;
        const response = await adminProductsService.updateProduct(id, updatePayload);
        toast.success(response.message || "Product updated successfully.");
      } else {
        const createPayload = toFormData({
          ...data,
          description,
          costPrice,
          stock,
          sizes,
          colors,
        }, files);
        const response = await adminProductsService.createProduct(createPayload);
        toast.success(response.message || "Product added successfully.");
      }
      await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      navigate("/admin/products");
    } catch (error) {
      const parsedError = parseApiError(error);
      setFormError(parsedError.message);
      if (parsedError.fieldErrors && Object.keys(parsedError.fieldErrors).length) {
        const fieldErrors: FormErrors = {};
        for (const [field, message] of Object.entries(parsedError.fieldErrors)) {
          if (field in form) fieldErrors[field as keyof ProductFormValues] = message;
          else if (field === "sizes" || field === "colors") fieldErrors[field] = message;
        }
        setErrors((current) => ({ ...current, ...fieldErrors }));
      }
      toast.error(parsedError.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingProduct) {
    return <FormState title="Loading product" message="Getting this product’s details…" />;
  }

  if (productsQuery.isError && !loadedProduct) {
    return <FormState title="Product couldn’t be loaded" message="Check the connection and try again." onRetry={() => void productsQuery.refetch()} />;
  }

  if (isProductMissing) {
    return <FormState title="Product not found" message="This product isn’t available in the loaded catalogue." />;
  }

  return (
    <div className="veyora-admin-page veyora-admin-form-page">
      <AdminFormHeader />
      <main className="veyora-admin-form-main">
        <Link className="veyora-admin-back" to="/admin/products">
          <ArrowLeft size={15} aria-hidden="true" /> Products
        </Link>
        <div className="veyora-admin-form-heading">
          <p className="veyora-admin-eyebrow">Catalogue management</p>
          <h1>{isEditing ? "Edit product" : "Add product"}</h1>
          <p>{isEditing ? "Update this product’s catalogue information." : "Add a new product to the Veyora catalogue."}</p>
        </div>

        <form className="veyora-admin-product-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          <section className="veyora-admin-form-section" aria-labelledby="product-basic-title">
            <div className="veyora-admin-form-section__heading">
              <h2 id="product-basic-title">Basic information</h2>
              <p>Product name, URL slug, and descriptions.</p>
            </div>
            <div className="veyora-admin-form-grid">
              <FormField label="Product name" required error={errors.name}>
                <input value={form.name} maxLength={100} onChange={(event) => updateField("name", event.target.value)} />
              </FormField>
              <FormField label="Slug" required error={errors.slug}>
                <input value={form.slug} maxLength={150} onChange={(event) => { setSlugWasEdited(true); updateField("slug", event.target.value.toLocaleLowerCase().replace(/\s+/g, "-")); }} />
              </FormField>
              <FormField label="Short description" hint="Optional · 300 characters maximum" error={errors.shortDescription} wide>
                <input value={form.shortDescription} maxLength={300} onChange={(event) => updateField("shortDescription", event.target.value)} />
              </FormField>
              <FormField
                label="Description"
                required={!isEditing}
                hint={isEditing ? "Leave blank to keep the current description." : "10 to 10,000 characters."}
                error={errors.description}
                wide
              >
                <textarea value={form.description} minLength={isEditing ? undefined : 10} maxLength={10000} rows={5} onChange={(event) => updateField("description", event.target.value)} />
              </FormField>
              <SpecificationEditor rows={specifications} setRows={setSpecifications} error={errors.specifications} />
            </div>
          </section>

          <section className="veyora-admin-form-section" aria-labelledby="product-pricing-title">
            <div className="veyora-admin-form-section__heading">
              <h2 id="product-pricing-title">Pricing and inventory</h2>
              <p>Prices are entered as whole numbers in INR.</p>
            </div>
            <div className="veyora-admin-form-grid veyora-admin-form-grid--pricing">
              <FormField label="Price" required error={errors.price}>
                <input type="number" min="1" step="1" value={form.price} onChange={(event) => updateField("price", event.target.value)} />
              </FormField>
              <FormField label="Compare-at price" hint="Optional · must be at least the price" error={errors.compareAtPrice}>
                <input type="number" min="1" step="1" value={form.compareAtPrice} onChange={(event) => updateField("compareAtPrice", event.target.value)} />
              </FormField>
              <FormField label="Cost price" required={!isEditing} hint={isEditing ? "Optional update · leave blank to keep current value" : undefined} error={errors.costPrice}>
                <input type="number" min="0" step="1" value={form.costPrice} onChange={(event) => updateField("costPrice", event.target.value)} />
              </FormField>
              <FormField label="Stock" required error={errors.stock}>
                <input type="number" min="0" step="1" value={form.stock} onChange={(event) => updateField("stock", event.target.value)} />
              </FormField>
            </div>
          </section>

          <section className="veyora-admin-form-section" aria-labelledby="product-options-title">
            <div className="veyora-admin-form-section__heading">
              <h2 id="product-options-title">Options</h2>
              <p>Choose available sizes and add the product colours.</p>
            </div>
            <div className="veyora-admin-form-grid">
              <fieldset className="veyora-admin-option-field" aria-describedby={errors.sizes ? "product-size-error" : undefined}>
                <legend>Sizes <span aria-hidden="true">*</span></legend>
                <div className="veyora-admin-size-options">
                  {SIZES.map((size) => (
                    <label className={sizes.includes(size) ? "is-selected" : ""} key={size}>
                      <input type="checkbox" checked={sizes.includes(size)} onChange={() => toggleSize(size)} />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
                {errors.sizes ? <span className="veyora-admin-field-error" id="product-size-error">{errors.sizes}</span> : null}
              </fieldset>
              <div className="veyora-admin-option-field">
                <label htmlFor="product-colour-input">Colours <span aria-hidden="true">*</span></label>
                <div className="veyora-admin-chip-input">
                  <input
                    id="product-colour-input"
                    value={colorInput}
                    onChange={(event) => setColorInput(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addColor(); } }}
                    aria-describedby={errors.colors ? "product-colour-error" : undefined}
                  />
                  <button type="button" onClick={addColor} aria-label="Add colour"><Plus size={16} aria-hidden="true" /></button>
                </div>
                <div className="veyora-admin-chips" aria-live="polite">
                  {colors.map((color) => (
                    <span className="veyora-admin-chip" key={color}>
                      {color}
                      <button type="button" onClick={() => setColors((current) => current.filter((item) => item !== color))} aria-label={`Remove ${color}`}>
                        <X size={13} aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
                {errors.colors ? <span className="veyora-admin-field-error" id="product-colour-error">{errors.colors}</span> : null}
              </div>
            </div>
          </section>

          <section className="veyora-admin-form-section" aria-labelledby="product-images-title">
            <div className="veyora-admin-form-section__heading">
              <h2 id="product-images-title">Product images{isEditing ? "" : " *"}</h2>
              <p>{isEditing ? "Choosing new images replaces the full current image set." : "Upload up to five JPG, PNG, or WEBP images."}</p>
            </div>
            {isEditing && existingImages.length ? (
              <div className="veyora-admin-existing-images" aria-label="Current product images">
                {existingImages.map((image, index) => <img src={image} alt={`Current product image ${index + 1}`} key={`${image}-${index}`} loading="lazy" />)}
              </div>
            ) : null}
            {files.length ? (
              <div className="veyora-admin-selected-images" aria-label="Selected replacement images">
                {files.map((file, index) => (
                  <div className="veyora-admin-image-preview" key={`${file.name}-${file.lastModified}`}>
                    <img src={imagePreviews[index]} alt={`Selected product image ${index + 1}`} />
                    <span>{file.name}</span>
                    <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}>
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <label className="veyora-admin-image-dropzone">
              <ImagePlus size={23} strokeWidth={1.5} aria-hidden="true" />
              <span>{files.length ? "Choose a different image set" : isEditing ? "Choose replacement images" : "Choose product images"}</span>
              <small>JPG, PNG, or WEBP · up to 5 files · 10 MB each</small>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { chooseImages(event.target.files); event.currentTarget.value = ""; }} />
            </label>
            {errors.images ? <span className="veyora-admin-field-error">{errors.images}</span> : null}
          </section>

          {formError ? <p className="veyora-admin-form-error" role="alert">{formError}</p> : null}
          <div className="veyora-admin-form-actions">
            <Link className="veyora-admin-form-cancel" to="/admin/products">Cancel</Link>
            <button className="veyora-admin-primary-button" type="submit" disabled={isSaving}>
              {isSaving ? <><LoaderCircle className="veyora-admin-spinner" size={16} aria-hidden="true" /> Saving…</> : isEditing ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function toFormData(data: Record<string, unknown>, files: File[]) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  }
  for (const file of files) formData.append("images", file);
  return formData;
}

function FormField({
  label,
  required = false,
  hint,
  error,
  wide = false,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const hintId = `hint-${label.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const errorId = `error-${label.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={`veyora-admin-form-field${wide ? " veyora-admin-form-field--wide" : ""}`}>
      <label>
        {label}{required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {hint ? <span className="veyora-admin-field-hint" id={hintId}>{hint}</span> : null}
      {error ? <span className="veyora-admin-field-error" id={errorId}>{error}</span> : null}
    </div>
  );
}

function SpecificationEditor({
  rows,
  setRows,
  error,
}: {
  rows: SpecificationRow[];
  setRows: React.Dispatch<React.SetStateAction<SpecificationRow[]>>;
  error?: string;
}) {
  return (
    <div className="veyora-admin-form-field veyora-admin-form-field--wide">
      <div className="veyora-admin-spec-heading">
        <label>Specifications <span className="veyora-admin-field-hint-inline">Optional</span></label>
        <button type="button" onClick={() => setRows((current) => [...current, { key: "", value: "" }])}>
          <Plus size={14} aria-hidden="true" /> Add specification
        </button>
      </div>
      {rows.length ? (
        <div className="veyora-admin-spec-rows">
          {rows.map((row, index) => (
            <div className="veyora-admin-spec-row" key={index}>
              <input aria-label={`Specification name ${index + 1}`} value={row.key} onChange={(event) => setRows((current) => current.map((item, rowIndex) => rowIndex === index ? { ...item, key: event.target.value } : item))} />
              <input aria-label={`Specification value ${index + 1}`} value={row.value} onChange={(event) => setRows((current) => current.map((item, rowIndex) => rowIndex === index ? { ...item, value: event.target.value } : item))} />
              <button type="button" aria-label={`Remove specification ${index + 1}`} onClick={() => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {error ? <span className="veyora-admin-field-error">{error}</span> : null}
    </div>
  );
}

function AdminFormHeader() {
  return (
    <header className="veyora-admin-header">
      <div className="veyora-admin-header__inner">
        <div className="veyora-admin-brand-wrap">
          <Link className="veyora-admin-wordmark" to="/" aria-label="veyora home">veyora<span>.</span></Link>
          <span className="veyora-admin-divider" aria-hidden="true" />
          <span className="veyora-admin-label">Admin</span>
        </div>
        <nav className="veyora-admin-nav" aria-label="Admin navigation">
          <Link to="/admin/products" aria-current="page">Products</Link>
          <Link to="/admin/users">Customers</Link>
        </nav>
        <Link className="veyora-admin-store-link" to="/">Storefront</Link>
      </div>
    </header>
  );
}

function FormState({ title, message, onRetry }: { title: string; message: string; onRetry?: () => void }) {
  return (
    <div className="veyora-admin-page">
      <AdminFormHeader />
      <main className="veyora-admin-form-state" role="status">
        <h1>{title}</h1>
        <p>{message}</p>
        {onRetry ? <button className="veyora-admin-primary-button" type="button" onClick={onRetry}>Try again</button> : null}
        <Link className="veyora-admin-form-cancel" to="/admin/products">Return to products</Link>
      </main>
    </div>
  );
}
