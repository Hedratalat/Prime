//fallback لو الأصلية مش موجودة، ولو مفيش بتسيب الخلفية البيج
export default function Photo({ src, fallback, alt = "", className = "" }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        const el = e.currentTarget;
        if (fallback && !el.dataset.fb) {
          el.dataset.fb = "1";
          el.src = fallback;
        } else {
          el.style.visibility = "hidden";
        }
      }}
      className={`bg-prime-sand object-cover ${className}`}
    />
  );
}
