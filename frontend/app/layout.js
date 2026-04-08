import "./globals.css";
import Providers from "./providers";
import ShellLayout from "../components/ShellLayout";

export const metadata = {
  title: "VietTravel Booking — Đặt tour trong & ngoài nước",
  description: "Khám phá điểm đến — đặt tour, khuyến mãi, thanh toán an toàn.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-slate-50">
        <Providers>
          <ShellLayout>{children}</ShellLayout>
        </Providers>
      </body>
    </html>
  );
}
