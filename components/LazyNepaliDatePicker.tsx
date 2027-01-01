import dynamic from "next/dynamic";

const LazyNepaliDatepicker = dynamic(() => import("@/components/DatePicker"), {
  ssr: false,
  loading: () => (
    <div className="h-10 w-full animate-pulse bg-muted rounded-md" />
  ),
});

export default LazyNepaliDatepicker;
