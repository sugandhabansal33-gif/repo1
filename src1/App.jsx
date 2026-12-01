import { BrowserRouter, Routes, Route} from "react-router-dom";
import { StoreApp } from "./StoreApp";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
// import { Product } from "./pages/Product";
import { Layout } from "./components/Layout";
// import { Product1 } from "./pages/Product1";
// import { Product2 } from "./pages/Product2";
// import {Product3} from "./pages/Product3"; 
import { P404 } from "./pages/P404";
import {ProductList} from "./pages/ProductList";
import {Products} from "./pages/Products";
//import { ProtectedRoutes } from "./utils/ProtectedRoutes";
export function App() {
    return (
        <div>
            <BrowserRouter>
            <Layout />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                {/* <Route element={<ProtectedRoutes />}>
                    <Route path="/products" element={<Product />}>
                        <Route path="product1" element={<Product1 />} />
                        <Route path="product2" element={<Product2 />} />
                        <Route path="product3" element={<Product3 />} />
                    </Route>
                </Route>  */} 
                <Route path="/products" element={<Products />}> 
                    <Route index element={<p>Products</p>} /> 
                    <Route path=":category" element={<ProductList />} /> 
                </Route> 
                <Route path="/inventory" element={<StoreApp />} /> 
                <Route path="/login" element={<h2>Login</h2>} /> 
                <Route path="*" element={<P404 />} /> 
            </Routes> 
            </BrowserRouter> 
        </div> 
    ); 
} 