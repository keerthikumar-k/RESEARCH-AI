export default function KeywordBadge({ keyword }: { keyword: string }) {
  return (
    <span className="badge bg-green-900/30 border border-green-800/30 text-green-400">
      {keyword}
    </span>
  );
}
