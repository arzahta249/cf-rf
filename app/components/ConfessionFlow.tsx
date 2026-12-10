"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { config, letter } from "../data/museum";
import BookModal from "./BookModal";

type Stage =
  | "letter"
  | "accept_video"
  | "accept_ask"
  | "accept_yes"
  | "accept_later"
  | "time"
  | "reject"
  | "feel"
  | "feel_yes"
  | "feel_no";

type Origin = "time" | "reject";

interface AnswersRecord {
  decision?: string;
  decemberInvite?: string;
  waitDuration?: string;
  hasFeelings?: string;
}

type MailStatus = "idle" | "sending" | "sent" | "needs_config";

function InkTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <header className="mb-4 text-center">
      {sub && (
        <p className="font-display text-[10px] tracking-[0.35em] text-[#8a5d25] font-semibold">
          {sub}
        </p>
      )}
      <h2 className="font-script mt-1 text-[38px] leading-tight text-[#4c0b15] sm:text-[48px]">
        {children}
      </h2>
      <div className="mx-auto mt-2 h-px w-28 bg-gradient-to-r from-transparent via-[#a77a38] to-transparent" />
    </header>
  );
}

function InkText({ children }: { children: ReactNode }) {
  return (
    <p className="font-serif-quote text-[17px] leading-[1.72] text-[#3a1c1e] sm:text-[19px]">
      {children}
    </p>
  );
}

function Hearts() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 20 }, (_, i) => (
        <span
          key={i}
          className="heart-particle absolute bottom-0 text-[#ff8fa3]"
          style={
            {
              left: `${(i * 37 + 7) % 96}%`,
              fontSize: `${16 + ((i * 7) % 20)}px`,
              animationDelay: `${(i % 7) * 0.45}s`,
              "--dur": `${5 + (i % 5)}s`,
            } as React.CSSProperties
          }
        >
          ♡
        </span>
      ))}
    </div>
  );
}

export default function ConfessionFlow({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState<Stage>("letter");
  const [origin, setOrigin] = useState<Origin>("reject");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("hari");
  const [videoDone, setVideoDone] = useState(false);
  const [videoErr, setVideoErr] = useState(false);
  const [summary, setSummary] = useState<string[]>([]);
  const [answers, setAnswers] = useState<AnswersRecord>({});
  const [mailStatus, setMailStatus] = useState<MailStatus>("idle");
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionIdRef = useRef<string>("");

  const durationText = amount ? `${amount} ${unit}` : "";

  const recordAndNotify = (
    line: string,
    patch: Partial<AnswersRecord>,
    isComplete = false
  ) => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = `museum-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
    }
    const nextSummary = [...summary, line];
    const nextAnswers = { ...answers, ...patch };
    setSummary(nextSummary);
    setAnswers(nextAnswers);
    setMailStatus("sending");

    void fetch("/api/confession", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: sessionIdRef.current,
        latestStep: line,
        isComplete,
        summaryLines: nextSummary,
        answers: nextAnswers,
      }),
    })
      .then((res) => res.json())
      .then((data: { delivered?: boolean }) => {
        setMailStatus(data.delivered ? "sent" : "needs_config");
      })
      .catch(() => {
        setMailStatus("needs_config");
      });
  };

  const shareText = `Halo, ini rangkuman lengkap jawabanku dari ${
    config.museumTitle
  }:\n${summary.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;

  const mailtoHref = `mailto:${encodeURIComponent(
    config.email
  )}?subject=${encodeURIComponent(
    `[${config.museumTitle}] Rangkuman Jawaban`
  )}&body=${encodeURIComponent(shareText)}`;

  const whatsappHref = `https://wa.me/${
    config.whatsapp
  }?text=${encodeURIComponent(shareText)}`;

  const renderFinalActions = () => (
    <div className="mt-5 space-y-4">
      {/* Rangkuman semua input jadi 1 */}
      {summary.length > 0 && (
        <div className="rounded-xl border border-[#b79156]/50 bg-[#fffaf0]/80 p-3.5 sm:p-4 text-left shadow-inner">
          <p className="font-display mb-2 text-center text-[10px] font-bold tracking-[0.22em] text-[#7a1022]">
            RANGKUMAN JAWABANMU
          </p>
          <ol className="space-y-1.5 text-[14.5px] sm:text-[15.5px] font-serif-quote text-[#3a1c1e]">
            {summary.map((item, idx) => (
              <li key={`${idx}-${item}`} className="flex gap-2">
                <span className="font-display text-xs font-bold text-[#9c6f2f] mt-0.5">
                  {idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-center text-[11px] text-[#7c5624]">
            {mailStatus === "sending" && "Mengirim rangkuman ke email…"}
            {mailStatus === "sent" &&
              `✓ Rangkuman jawaban sudah terkirim ke ${config.email}`}
            {mailStatus === "needs_config" &&
              "Rangkuman sudah disimpan. Kamu juga bisa kirim lewat tombol di bawah:"}
          </p>
        </div>
      )}

      <div className="flex flex-col items-center gap-2.5">
        {mailStatus === "needs_config" && config.email && (
          <a href={mailtoHref} className="btn-ink-gold w-full sm:w-auto">
            Kirim Rangkuman ke Email
          </a>
        )}
        {config.whatsapp && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ink-gold w-full sm:w-auto"
          >
            Kirim jawabanku lewat WhatsApp
          </a>
        )}
        <button type="button" onClick={onExit} className="btn-ink-outline w-full sm:w-auto">
          Tutup buku &amp; jalan lagi
        </button>
      </div>
    </div>
  );

  // ------------------ SURAT PENGAKUAN (2 HALAMAN) ------------------
  if (stage === "letter") {
    return (
      <BookModal
        pageKey={stage}
        coverLabel="TEMPAT PEMBERHENTIAN TERAKHIR"
        coverTitle={letter.title}
        showCloseButton={false}
        leftPage={
          <div className="space-y-4">
            <InkTitle sub="TEMPAT PEMBERHENTIAN TERAKHIR">{letter.title}</InkTitle>
            <InkText>Untuk {config.herName},</InkText>
            <InkText>{letter.intro}</InkText>
            <InkText>{letter.body}</InkText>
            <div className="pt-2 text-center text-[#9e7234] text-sm tracking-[0.4em]">
              ✦ ♡ ✦
            </div>
          </div>
        }
        rightPage={
          <div className="flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="rounded-xl border border-[#b79156]/45 bg-[#fffaf0]/65 p-4 sm:p-5 shadow-inner">
                <p className="font-display mb-3 text-center text-[11px] font-semibold tracking-[0.22em] text-[#7a1022]">
                  {letter.reasonsTitle.toUpperCase()}
                </p>
                <ol className="space-y-2">
                  {letter.reasons.map((r, i) => (
                    <li key={r} className="flex gap-2.5">
                      <span className="font-display mt-0.5 text-xs font-bold text-[#9c6f2f]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-serif-quote text-[16.5px] leading-snug text-[#3a1c1e] sm:text-[18px]">
                        {r}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <InkText>{letter.closing}</InkText>

              <p className="font-script text-right text-[34px] text-[#4c0b15]">
                {config.myName}
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 pt-1">
              <button
                type="button"
                className="btn-ink-gold min-h-[44px]"
                onClick={() => {
                  recordAndNotify("Keputusan: Aku menerima perasaanmu", {
                    decision: "Terima",
                  });
                  setStage("accept_video");
                }}
              >
                Terima ♡
              </button>
              <button
                type="button"
                className="btn-ink-outline min-h-[44px]"
                onClick={() => {
                  recordAndNotify("Keputusan: Aku perlu waktu", {
                    decision: "Perlu waktu",
                  });
                  setOrigin("time");
                  setStage("time");
                }}
              >
                Perlu waktu
              </button>
              <button
                type="button"
                className="btn-ink-outline min-h-[44px]"
                onClick={() => {
                  recordAndNotify("Keputusan: Maaf, aku belum bisa menerima", {
                    decision: "Tolak",
                  });
                  setOrigin("reject");
                  setStage("reject");
                }}
              >
                Tolak
              </button>
            </div>
          </div>
        }
      />
    );
  }

  // ------------------ DITERIMA: VIDEO APRESIASI ------------------
  if (stage === "accept_video") {
    return (
      <BookModal
        pageKey={stage}
        coverLabel="BAB SELANJUTNYA"
        coverTitle="Kamu Begitu Indah"
        showCloseButton={false}
        leftPage={
          <div className="space-y-4">
            <InkTitle sub="TERIMA KASIH">Kamu Begitu Indah</InkTitle>
            <InkText>
              Terima kasih sudah menerima. Izinkan aku mengatakan satu hal yang sudah lama
              ingin kusampaikan: kamu cantik, bukan hanya di wajah, tapi juga dari caramu
              tersenyum, berbicara, dan memperlakukan orang lain.
            </InkText>
            <InkText>
              Ada sesuatu yang tenang dan hangat dari dirimu yang membuat siapa pun nyaman.
              Tontonlah video di halaman sebelah sampai selesai ya.
            </InkText>
          </div>
        }
        rightPage={
          <div className="flex flex-col items-center justify-center">
            <div className="w-full overflow-hidden rounded-xl border-2 border-[#a77a38]/70 bg-black shadow-[0_12px_32px_rgba(60,20,24,0.35)]">
              {!videoErr ? (
                <video
                  ref={videoRef}
                  src={config.appreciationVideo}
                  controls
                  playsInline
                  className="aspect-video w-full bg-black"
                  onEnded={() => setVideoDone(true)}
                  onError={() => setVideoErr(true)}
                />
              ) : (
                <div className="flex aspect-video items-center justify-center p-6 text-center text-sm text-[#e8d6c0]/90">
                  Video belum ditaruh. Simpan file di{" "}
                  <code className="mx-1 text-[#f3d98f]">
                    public{config.appreciationVideo}
                  </code>
                </div>
              )}
            </div>

            {(videoDone || videoErr) && (
              <button
                type="button"
                className="btn-ink-gold mt-6"
                onClick={() => {
                  if (videoDone) {
                    recordAndNotify("Sudah menonton video apresiasi sampai selesai", {});
                  }
                  setStage("accept_ask");
                }}
              >
                Buka Halaman Berikutnya ♡
              </button>
            )}
          </div>
        }
      />
    );
  }

  // ------------------ DITERIMA: AJAKAN DESEMBER ------------------
  if (stage === "accept_ask") {
    return (
      <BookModal
        pageKey={stage}
        showCloseButton={false}
        rightPage={
          <div className="mx-auto max-w-md space-y-5 text-center">
            <InkTitle sub="SATU PERTANYAAN LAGI">Main Bareng?</InkTitle>
            <InkText>
              Di bulan {config.monthName} ini, maukah kamu main bersamaku? Jalan-jalan,
              ngobrol panjang, atau sekadar menikmati hari bersama.
            </InkText>
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <button
                type="button"
                className="btn-ink-gold"
                onClick={() => {
                  const ans = `Ajakan bulan ${config.monthName}: Mau main bareng`;
                  recordAndNotify(ans, { decemberInvite: ans }, true);
                  setStage("accept_yes");
                }}
              >
                Mau ♡
              </button>
              <button
                type="button"
                className="btn-ink-outline"
                onClick={() => {
                  const ans = `Ajakan bulan ${config.monthName}: Lain kali ya`;
                  recordAndNotify(ans, { decemberInvite: ans }, true);
                  setStage("accept_later");
                }}
              >
                Lain kali ya
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (stage === "accept_yes") {
    return (
      <>
        <Hearts />
        <BookModal
          pageKey={stage}
          showCloseButton={false}
          rightPage={
            <div className="mx-auto max-w-md space-y-4 text-center">
              <InkTitle sub="AKU BAHAGIA">Terima Kasih ♡</InkTitle>
              <InkText>
                Aku senang sekali kamu menerima perasaanku dan mau main bersamaku di bulan{" "}
                {config.monthName} ini. Hari ini jadi salah satu hari paling membahagiakan
                buatku. Aku janji akan menjaga kepercayaanmu, dan membuat setiap harinya
                berkesan.
              </InkText>
              {renderFinalActions()}
            </div>
          }
        />
      </>
    );
  }

  if (stage === "accept_later") {
    return (
      <>
        <Hearts />
        <BookModal
          pageKey={stage}
          showCloseButton={false}
          rightPage={
            <div className="mx-auto max-w-md space-y-4 text-center">
              <InkTitle sub="TIDAK APA-APA">Aku Mengerti</InkTitle>
              <InkText>
                Terima kasih sudah menerima perasaanku. Soal main bersama di bulan{" "}
                {config.monthName}, tidak apa-apa kalau belum bisa. Kapan pun kamu siap, aku
                akan selalu ada. Tidak ada yang terburu-buru.
              </InkText>
              {renderFinalActions()}
            </div>
          }
        />
      </>
    );
  }

  // ------------------ PERLU WAKTU ------------------
  if (stage === "time") {
    return (
      <BookModal
        pageKey={stage}
        showCloseButton={false}
        rightPage={
          <div className="mx-auto max-w-md space-y-5 text-center">
            <InkTitle sub="TERIMA KASIH SUDAH JUJUR">Aku Menghargainya</InkTitle>
            <InkText>
              Terima kasih sudah jujur. Aku sangat menghargai keputusanmu untuk meluangkan
              waktu, dan tidak ada paksaan sama sekali. Boleh aku tahu, kira-kira kamu butuh
              waktu berapa lama?
            </InkText>
            <div className="flex gap-3">
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Jumlah"
                className="field-ink w-1/2"
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="field-ink w-1/2"
              >
                <option value="hari">hari</option>
                <option value="minggu">minggu</option>
                <option value="bulan">bulan</option>
              </select>
            </div>
            <button
              type="button"
              className="btn-ink-gold"
              onClick={() => {
                const durMsg = durationText
                  ? `Waktu yang dibutuhkan: ${durationText}`
                  : "Waktu yang dibutuhkan: Belum disebutkan";
                recordAndNotify(durMsg, { waitDuration: durationText || "Belum diisi" });
                setStage("feel");
              }}
            >
              Lanjut ke Halaman Berikutnya
            </button>
          </div>
        }
      />
    );
  }

  // ------------------ DITOLAK ------------------
  if (stage === "reject") {
    return (
      <BookModal
        pageKey={stage}
        showCloseButton={false}
        rightPage={
          <div className="mx-auto max-w-md space-y-5 text-center">
            <InkTitle sub="TERIMA KASIH">Aku Menghargainya</InkTitle>
            <InkText>
              Terima kasih sudah jujur. Aku menghargai keputusanmu sepenuhnya, dan perasaan
              ini tidak akan mengubah rasa hormatku padamu.
            </InkText>
            <button
              type="button"
              className="btn-ink-gold"
              onClick={() => setStage("feel")}
            >
              Lanjut ke Halaman Berikutnya
            </button>
          </div>
        }
      />
    );
  }

  // ------------------ PERTANYAAN PERASAAN ------------------
  if (stage === "feel") {
    return (
      <BookModal
        pageKey={stage}
        showCloseButton={false}
        rightPage={
          <div className="mx-auto max-w-md space-y-5 text-center">
            <InkTitle sub="SATU HAL SAJA">Boleh Aku Tahu?</InkTitle>
            <InkText>
              Jujur saja ya, apakah ada rasa suka walau sedikit saja kepadaku? Apa pun
              jawabanmu, aku akan menghargainya.
            </InkText>
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <button
                type="button"
                className="btn-ink-gold"
                onClick={() => {
                  const ans = "Perasaan: Ada rasa suka walau sedikit";
                  recordAndNotify(ans, { hasFeelings: "Ada sedikit" }, true);
                  setStage("feel_yes");
                }}
              >
                Ada, sedikit
              </button>
              <button
                type="button"
                className="btn-ink-outline"
                onClick={() => {
                  const ans = "Perasaan: Belum ada rasa suka";
                  recordAndNotify(ans, { hasFeelings: "Belum ada" }, true);
                  setStage("feel_no");
                }}
              >
                Belum ada
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (stage === "feel_yes") {
    return (
      <>
        <Hearts />
        <BookModal
          pageKey={stage}
          showCloseButton={false}
          leftPage={
            <div className="space-y-4">
              <InkTitle sub="TERIMA KASIH">Itu Sudah Berarti</InkTitle>
              <InkText>
                {origin === "time"
                  ? `Terima kasih sudah jujur. Mengetahui ada sedikit rasa itu sudah membuatku sangat senang. Aku akan menunggu${
                      durationText ? ` selama ${durationText}` : ""
                    } dengan sabar, tanpa memaksa.`
                  : "Terima kasih sudah jujur. Mengetahui ada sedikit rasa itu cukup berarti bagiku. Aku tetap menghargai keputusanmu dan tidak akan memaksa, kita biarkan semuanya berjalan apa adanya."}
              </InkText>
              <InkText>
                Sebelum menutup buku ini, ada satu video apresiasi yang memang khusus
                kusiapkan untukmu. Tontonlah ya ♡
              </InkText>
            </div>
          }
          rightPage={
            <div className="space-y-4">
              <div className="w-full overflow-hidden rounded-xl border-2 border-[#a77a38]/70 bg-black shadow-[0_12px_32px_rgba(60,20,24,0.35)]">
                <video
                  src={config.appreciationVideo}
                  controls
                  playsInline
                  className="aspect-video w-full bg-black"
                />
              </div>
              {renderFinalActions()}
            </div>
          }
        />
      </>
    );
  }

  return (
    <BookModal
      pageKey={stage}
      showCloseButton={false}
      rightPage={
        <div className="mx-auto max-w-md space-y-4 text-center">
          <InkTitle sub="TERIMA KASIH">Aku Mengerti</InkTitle>
          <InkText>
            Terima kasih sudah menjawab dengan jujur. Aku menghargai keputusanmu sepenuh
            hati. Semoga kamu selalu bahagia, dan terima kasih sudah mau berjalan sampai
            ujung museum ini bersamaku.
          </InkText>
          {renderFinalActions()}
        </div>
      }
    />
  );
}
