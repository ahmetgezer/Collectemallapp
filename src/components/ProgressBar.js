function ProgressBar({ theme, percent = 0 }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <View
      style={{
        height: 8,
        borderRadius: 999,
        backgroundColor: theme.line,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${p}%`,
          height: 8,
          borderRadius: 999,
          backgroundColor: theme.primary,
        }}
      />
    </View>
  );
}
