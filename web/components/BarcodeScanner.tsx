"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, Camera, AlertCircle, CheckCircle } from "lucide-react";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({
  onScan,
  onClose,
}: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const [lastScannedCode, setLastScannedCode] = useState("");

  useEffect(() => {
    const initScanner = async () => {
      try {
        const container = document.getElementById("qr-reader");
        if (!container) {
          setError("Scanner container not found");
          return;
        }

        const html5QrCode = new Html5Qrcode("qr-reader");
        scannerRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 200, height: 200 },
          aspectRatio: 1.0,
          disableFlip: false,
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            if (decodedText !== lastScannedCode) {
              setLastScannedCode(decodedText);
              setTimeout(() => {
                onScan(decodedText);
                setIsScanning(false);
              }, 300);
            }
          },
          (errorMessage) => {
            // Suppress repeated errors
          },
        );

        isRunningRef.current = true;
        setIsScanning(true);
        setError("");
      } catch (err: any) {
        setError(err.message || "Failed to initialize camera");
        console.error("Scanner initialization error:", err);
        isRunningRef.current = false;
      }
    };

    initScanner();

    return () => {
      const stopScanner = async () => {
        if (scannerRef.current && isRunningRef.current) {
          try {
            await scannerRef.current.stop();
            isRunningRef.current = false;
          } catch (err) {
            console.error("Error stopping scanner:", err);
          }
        }
      };
      stopScanner();
    };
  }, [onScan, lastScannedCode]);

  const handleClose = async () => {
    if (scannerRef.current && isRunningRef.current) {
      try {
        await scannerRef.current.stop();
        isRunningRef.current = false;
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
              <Camera size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Scan Barcode</h2>
              <p className="text-blue-100 text-xs">Arahkan ke barcode produk</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            title="Tutup"
          >
            <X size={24} className="text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error ? (
            <div className="space-y-4">
              <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle
                  size={20}
                  className="text-red-600 flex-shrink-0 mt-0.5"
                />
                <div className="flex-1">
                  <p className="font-semibold text-red-900 text-sm">
                    Kamera Tidak Tersedia
                  </p>
                  <p className="text-red-700 text-xs mt-1">{error}</p>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700 font-medium text-sm mb-2">
                  Solusi:
                </p>
                <ul className="text-gray-600 text-xs space-y-1 list-disc list-inside">
                  <li>Berikan izin akses kamera ke browser</li>
                  <li>Gunakan HTTPS atau localhost</li>
                  <li>Refresh halaman dan coba lagi</li>
                  <li>Gunakan input manual barcode sebagai alternatif</li>
                </ul>
              </div>
              <button
                onClick={handleClose}
                className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Tutup
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Scanner Container */}
              <div className="relative bg-gray-900 rounded-xl overflow-hidden border-4 border-gray-200">
                <div
                  id="qr-reader"
                  style={{
                    width: "100%",
                    height: "280px",
                  }}
                  className="relative"
                ></div>

                {/* Overlay dengan animasi */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 border-2 border-transparent border-t-blue-500 border-r-blue-500 border-b-blue-500 border-l-blue-500 rounded-lg m-10 animate-pulse"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-32 h-32 border-2 border-blue-400 rounded-lg opacity-30 animate-pulse"></div>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="absolute top-3 right-3 bg-black bg-opacity-70 px-3 py-1.5 rounded-full flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-white text-xs font-medium">Live</span>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-blue-900 text-sm font-medium mb-2">
                  💡 Tips:
                </p>
                <ul className="text-blue-800 text-xs space-y-1 list-disc list-inside">
                  <li>Posisikan barcode di tengah layar</li>
                  <li>Pastikan pencahayaan cukup</li>
                  <li>Barcode akan otomatis terdeteksi</li>
                </ul>
              </div>

              {/* Status text */}
              {isScanning && (
                <p className="text-center text-gray-600 text-sm">
                  ✓ Scanner siap. Tampilkan barcode...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
