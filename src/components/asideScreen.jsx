function AsideScreen() {
  return (
    <div className="relative hidden min-h-[520px] w-[40%] overflow-hidden rounded-2xl md:block">
      <img
        src="/aside-image.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-brand-800/90 via-brand-700/70 to-brand-600/50"
      />
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-8 text-center text-white">
        <p className="font-serif text-4xl font-bold">Food Palace</p>
        <p className="max-w-xs text-sm leading-relaxed text-brand-50">
          Your journey to delicious, authentic Nigerian meals starts here.
        </p>
      </div>
    </div>
  );
}

export default AsideScreen;
