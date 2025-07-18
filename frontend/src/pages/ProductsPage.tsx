import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Snackbar,
  Stack,
  IconButton,
  Divider,
  Paper,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";

interface Product {
  _id: string;
  name: string;
  price: number;
  stock?: number;
  description?: string;
  image?: string;
}

const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });
  // Sepet için local state (örnek)
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>(
    []
  );
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("/api/products")
      .then((res) => {
        // API'dan dönen veri array ise direkt, obje ise products içinden al
        const data = res.data;
        if (Array.isArray(data)) {
          setProducts(data);
        } else if (Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError("Ürünler alınamadı");
        setLoading(false);
      });
  }, []);

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setSnackbar({ open: true, message: "Ürün sepete eklendi" });
  };

  // Sepetten ürün çıkarma fonksiyonu
  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  // Toplam tutar hesaplama
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Satın alma işlemi
  const handlePurchase = async () => {
    if (cart.length === 0) return;
    const token = localStorage.getItem("token");
    try {
      await axios.post(
        "/api/purchases",
        {
          items: cart.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSnackbar({ open: true, message: "Satın alma başarılı!" });
      setCart([]);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message:
          err.response?.data?.error || "Satın alma sırasında hata oluştu",
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        backgroundImage:
          'url("https://i.pinimg.com/1200x/4f/ac/47/4fac47aab141cf9e807d0a107b7bedfd.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        p: 3,
      }}
    >
      {/* Ana Menüye Dön Butonu - resmin içinde sağ üstte */}
      <Box
        sx={{
          position: "absolute",
          top: 24,
          right: 32,
          zIndex: 2,
          bgcolor: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          boxShadow: 3,
          px: 2.5,
          py: 1,
        }}
      >
        <Button
          variant="text"
          color="error"
          sx={{ fontWeight: 700, borderRadius: 2, fontSize: 16 }}
          onClick={() =>
            navigate(localStorage.getItem("token") ? "/dashboard" : "/")
          }
        >
          Ana Menüye Dön
        </Button>
      </Box>
      <Typography variant="h4" fontWeight={700} mb={3} align="center">
        Ürünler
      </Typography>
      {loading ? (
        <Typography align="center">Yükleniyor...</Typography>
      ) : error ? (
        <Typography color="error" align="center">
          {error}
        </Typography>
      ) : (
        <Stack direction="row" flexWrap="wrap" gap={3} justifyContent="center">
          {products.map((product) => (
            <Box
              key={product._id}
              sx={{ minWidth: 280, maxWidth: 340, flex: "1 1 300px" }}
            >
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {product.image && (
                  <CardMedia
                    component="img"
                    height="160"
                    image={product.image}
                    alt={product.name}
                  />
                )}
                <CardContent>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    {product.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    {product.description}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    color="primary"
                    fontWeight={700}
                  >
                    ₺{product.price}
                  </Typography>
                  {product.stock !== undefined && (
                    <Typography variant="caption" color="text.secondary">
                      Stok: {product.stock}
                    </Typography>
                  )}
                  <Button
                    variant="contained"
                    color="error"
                    fullWidth
                    sx={{ mt: 2, fontWeight: 700 }}
                    onClick={() => handleAddToCart(product)}
                  >
                    Sepete Ekle
                  </Button>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Stack>
      )}
      {/* Modern Sepet Kartı */}
      {cart.length > 0 && (
        <Paper elevation={6} sx={{ mt: 5, p: 3, maxWidth: 500, mx: "auto" }}>
          <Typography variant="h6" fontWeight={700} mb={2} align="center">
            Sepetim
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack spacing={2}>
            {cart.map((item) => (
              <Box
                key={item.product._id}
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
              >
                <Typography sx={{ flex: 1 }}>
                  {item.product.name} x {item.quantity}
                </Typography>
                <Typography sx={{ minWidth: 80 }}>
                  ₺{item.product.price * item.quantity}
                </Typography>
                <IconButton
                  color="error"
                  onClick={() => handleRemoveFromCart(item.product._id)}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography fontWeight={700}>Toplam:</Typography>
            <Typography fontWeight={700}>₺{totalPrice}</Typography>
          </Box>
          <Button
            variant="contained"
            color="error"
            fullWidth
            size="large"
            sx={{ fontWeight: 700, fontSize: 18, mt: 1 }}
            onClick={handlePurchase}
          >
            Satın Al
          </Button>
        </Paper>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ open: false, message: "" })}
        message={snackbar.message}
      />
    </Box>
  );
};

export default ProductsPage;
