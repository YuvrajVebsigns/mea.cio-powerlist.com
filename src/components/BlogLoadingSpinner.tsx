type BlogLoadingSpinnerProps = {
  label: string;
};

export default function BlogLoadingSpinner({ label }: BlogLoadingSpinnerProps) {
  return (
    <div className="blog-loading" role="status" aria-label={label}>
      <span className="blog-loading-spinner" aria-hidden="true" />
    </div>
  );
}
