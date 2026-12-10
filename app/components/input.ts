export interface InputState {
  /** strafe kiri(-1)/kanan(+1) dari lingkaran kontrol mobile */
  moveX: number;
  /** maju(+1)/mundur(-1) dari lingkaran kontrol mobile */
  moveY: number;
  /** jalan otomatis ke depan */
  auto: boolean;
  /** kunci gerakan (buku/surat terbuka) */
  locked: boolean;
  /** minta kamera mendekati bingkai ke-N (-1 = tidak ada) */
  request: number;
}
