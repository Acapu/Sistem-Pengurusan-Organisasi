import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { payments } from '../services/api';

interface PaymentStatus {
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'UNKNOWN';
  amount: number | null;
  campaignId: string | null;
  campaignTitle: string | null;
  donorName: string;
  billCode: string;
}

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const billCode = searchParams.get('billcode') ?? searchParams.get('BillCode') ?? '';
  const statusIdParam = searchParams.get('status_id');

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!billCode) {
      setError('Kod bil tidak dijumpai.');
      setLoading(false);
      return;
    }

    const checkStatus = async () => {
      try {
        const data = await payments.getStatus(billCode);
        setPaymentStatus(data);
      } catch {
        // Fallback: use status_id from redirect params if backend call fails
        setPaymentStatus({
          status: statusIdParam === '1' ? 'COMPLETED' : 'CANCELLED',
          amount: null,
          campaignId: null,
          campaignTitle: null,
          donorName: '',
          billCode,
        });
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
  }, [billCode, statusIdParam]);

  const isSuccess = paymentStatus?.status === 'COMPLETED';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Mengesahkan pembayaran anda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-8 text-center">
        {error ? (
          <>
            <div className="text-4xl mb-4">⚠️</div>
            <h1 className="text-xl font-bold text-gray-800 mb-2">Ralat</h1>
            <p className="text-gray-500 mb-6">{error}</p>
            <Link to="/campaigns" className="btn-primary px-6 py-2 rounded-lg">
              Kembali ke Kempen
            </Link>
          </>
        ) : isSuccess ? (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Derma Berjaya!</h1>
            <p className="text-gray-500 mb-6">Terima kasih atas sumbangan anda.</p>

            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3 mb-6">
              {paymentStatus?.campaignTitle && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Kempen</span>
                  <span className="font-medium text-gray-800 text-right max-w-[60%]">
                    {paymentStatus.campaignTitle}
                  </span>
                </div>
              )}
              {paymentStatus?.amount != null && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Jumlah</span>
                  <span className="font-bold text-purple-700">
                    RM {Number(paymentStatus.amount).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">No. Rujukan</span>
                <span className="font-mono text-xs text-gray-600">{paymentStatus?.billCode}</span>
              </div>
            </div>

            <p className="text-xs text-gray-400 mb-6">
              Resit telah dihantar ke e-mel anda (jika berkenaan).
            </p>

            <div className="flex gap-3 justify-center">
              {paymentStatus?.campaignId && (
                <Link
                  to={`/campaigns/${paymentStatus.campaignId}`}
                  className="px-4 py-2 border border-purple-600 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-50 transition"
                >
                  Lihat Kempen
                </Link>
              )}
              <Link
                to="/dashboard"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition"
              >
                Papan Pemuka Saya
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Pembayaran Tidak Berjaya</h1>
            <p className="text-gray-500 mb-6">
              Pembayaran anda tidak dapat diproses atau telah dibatalkan.
            </p>
            {paymentStatus?.billCode && (
              <p className="text-xs text-gray-400 mb-6">No. Rujukan: {paymentStatus.billCode}</p>
            )}
            <div className="flex gap-3 justify-center">
              {paymentStatus?.campaignId && (
                <Link
                  to={`/campaigns/${paymentStatus.campaignId}`}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition"
                >
                  Cuba Semula
                </Link>
              )}
              <Link
                to="/campaigns"
                className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
              >
                Kembali ke Kempen
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
