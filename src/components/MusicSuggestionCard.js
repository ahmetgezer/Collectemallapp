import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { getComicMusicSuggestions } from '../helpers/getComicMusicSuggestions';

function TinyBadge({ label, bg, color }) {
  return (
    <View
      style={{
        width: 18,
        height: 18,
        borderRadius: 6,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color, fontSize: 10, fontWeight: '800' }}>{label}</Text>
    </View>
  );
}

export default function MusicSuggestionCard({ comic, theme }) {
  const { t } = useTranslation();
  const [musicSuggestion, setMusicSuggestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const isBadText = (value) =>
    typeof value === 'string' &&
    (/[\uFFFD\u00C3\u00C2\u00C4\u00C5\u010C\u017D]/.test(value) || value.includes('??'));

  const comicKey = useMemo(() => {
    if (!comic) return '';
    return [
      comic.id,
      comic.isbn,
      comic.title,
      comic.author,
      comic.seriesName,
      comic.issueNumber,
      comic.year,
      comic.category,
    ]
      .filter(Boolean)
      .join('|');
  }, [
    comic?.id,
    comic?.isbn,
    comic?.title,
    comic?.author,
    comic?.seriesName,
    comic?.issueNumber,
    comic?.year,
    comic?.category,
  ]);

  useEffect(() => {
    let mounted = true;
    if (!comic?.title) {
      setLoading(false);
      return undefined;
    }

    (async () => {
      try {
        setLoading(true);
        const suggestions = await getComicMusicSuggestions(comic);
        if (mounted) {
          setMusicSuggestion(suggestions || null);
        }
      } catch (err) {
        console.error('[musicSuggestion] fetch failed:', err);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [comicKey]);

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: theme.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.line,
          padding: 12,
          marginBottom: 16,
          alignItems: 'center',
        }}
      >
        <ActivityIndicator color={theme.text} />
        <Text style={{ color: theme.sub, marginTop: 8 }}>{t('music.loading')}</Text>
      </View>
    );
  }

  if (!musicSuggestion || !musicSuggestion.tracks?.length) {
    return (
      <View
        style={{
          backgroundColor: theme.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.line,
          padding: 12,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>
          {t('music.title')}
        </Text>
        <Text style={{ color: theme.sub, marginTop: 6 }}>{t('music.none')}</Text>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: theme.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 12,
        marginBottom: 16,
      }}
    >
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 18,
              height: 18,
              borderRadius: 6,
              backgroundColor: theme.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Feather name="music" size={12} color={theme.primaryText ?? '#fff'} />
          </View>
          <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>
            {t('music.title')}
          </Text>
        </View>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.sub} />
      </Pressable>

      {expanded && (
        <>
          {!!musicSuggestion.theme && !isBadText(musicSuggestion.theme) && (
            <Text style={{ color: theme.text, marginTop: 6, fontWeight: '600' }}>
              {t('music.theme')}: {musicSuggestion.theme}
            </Text>
          )}
          {!!musicSuggestion.description && !isBadText(musicSuggestion.description) && (
            <Text style={{ color: theme.sub, marginTop: 4 }}>{musicSuggestion.description}</Text>
          )}

          <View style={{ marginTop: 8 }}>
            {musicSuggestion.tracks.map((track, idx) => {
              const coverUri = track.image || track.cover || '';
              return (
                <View
                  key={`${track.title}-${idx}`}
                  style={{
                    marginTop: idx ? 10 : 0,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 10,
                    padding: 8,
                    backgroundColor: theme.bg,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {coverUri ? (
                      <Image
                        source={{ uri: coverUri }}
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 8,
                          marginRight: 10,
                        }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 8,
                          marginRight: 10,
                          backgroundColor: theme.card,
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderWidth: 1,
                          borderColor: theme.line,
                        }}
                      >
                        <Feather name="music" size={18} color={theme.sub} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '600' }}>
                        {track.title} {track.artist ? `- ${track.artist}` : ''}
                      </Text>
                      {!!track.reason && !isBadText(track.reason) && (
                        <Text style={{ color: theme.sub, marginTop: 2 }}>{track.reason}</Text>
                      )}
                    </View>
                  </View>

                  <View style={{ marginTop: 6 }}>
                    {!!track.spotify && (
                      <Pressable
                        onPress={() => Linking.openURL(track.spotify)}
                        style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center' }}
                      >
                        <FontAwesome name="spotify" size={14} color="#1DB954" />
                        <Text style={{ color: '#1DB954', fontWeight: '600', marginLeft: 6 }}>
                          {t('music.spotifyListen')}
                        </Text>
                      </Pressable>
                    )}
                    {!!track.youtube && (
                      <Pressable
                        onPress={() => Linking.openURL(track.youtube)}
                        style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center' }}
                      >
                        <FontAwesome name="youtube-play" size={14} color="#FF0000" />
                        <Text style={{ color: '#FF0000', fontWeight: '600', marginLeft: 6 }}>
                          {t('music.youtubePlaylist')}
                        </Text>
                      </Pressable>
                    )}
                    {!!track.itunes && (
                      <Pressable
                        onPress={() => Linking.openURL(track.itunes)}
                        style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center' }}
                      >
                        <FontAwesome name="music" size={14} color={theme.text} />
                        <Text style={{ color: theme.text, fontWeight: '600', marginLeft: 6 }}>
                          {t('music.itunesOpen')}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}
