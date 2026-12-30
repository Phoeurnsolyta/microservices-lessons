const VISUAL_RULES = [
    {
        match: /iphone|phone|galaxy|pixel/i,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /macbook|laptop|notebook/i,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /airpod|earbud|headphone/i,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /keyboard/i,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /hub|usb|mouse|charger|cable/i,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /t-shirt|tee|shirt|camisole|top/i,
        category: "Clothes",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /jacket|denim|coat|hoodie|sweater/i,
        category: "Clothes",
        image: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /short|pant|jean|dress|skirt/i,
        category: "Clothes",
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /serum|vitamin|toner|essence/i,
        category: "Cosmetics",
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /lip|tint|lipstick|gloss|blush/i,
        category: "Cosmetics",
        image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /sunscreen|spf|cream|lotion|moisturizer|mask/i,
        category: "Cosmetics",
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80",
    },
    {
        match: /sticker|pack|coffee|gift/i,
        category: "Essentials",
        image: "https://images.unsplash.com/photo-1572375992501-4b0892d50c69?auto=format&fit=crop&w=600&q=80",
    },
];

export const PRODUCT_CATEGORIES = [
    "All products",
    "Electronics",
    "Clothes",
    "Cosmetics",
    "Essentials",
];

export function getProductMeta(product) {
    const text = `${product?.name || ""} ${product?.description || ""}`;
    for (const rule of VISUAL_RULES) {
        if (rule.match.test(text)) {
            return {
                category: rule.category,
                image: product?.imageUrl || rule.image,
            };
        }
    }
    return {
        category: "Essentials",
        image:
            product?.imageUrl ||
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
    };
}