export default function LoadingScreen() {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-lavender-200 border-t-lavender-500 animate-spin" />
        <p className="text-gray-500 font-medium">Loading MaaCare...</p>
      </div>
    </div>
  );
}
