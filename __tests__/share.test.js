import { useShareStore } from '../src/store/slices/shareSlice';
import { extractShareIdFromLink, generateShareLink, isShareValid } from '../src/utils/shareUtils';

describe('Share Feature', () => {
  beforeEach(() => {
    useShareStore.setState({ shares: {} });
  });

  it('should create a share', () => {
    const { createShare, getAllShares } = useShareStore.getState();

    createShare('comic', [{ id: '1', name: 'Test Comic' }], {
      title: 'Test Share',
      isPublic: false,
    });

    const shares = getAllShares();
    expect(shares.length).toBe(1);
    expect(shares[0].title).toBe('Test Share');
    expect(shares[0].itemType).toBe('comic');
  });

  it('should generate share link', () => {
    const shareId = 'test123';
    const link = generateShareLink(shareId);

    expect(link).toContain('celapp://share/test123');
    expect(extractShareIdFromLink(link)).toBe(shareId);
  });

  it('should generate link with password', () => {
    const shareId = 'test123';
    const password = 'secret123';
    const link = generateShareLink(shareId, password);

    expect(link).toContain('password=secret123');
  });

  it('should expire share at correct time', () => {
    const share = {
      id: '1',
      title: 'Test',
      items: [],
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000).toISOString(),
      password: null,
      public: false,
      itemType: 'comic',
    };

    expect(isShareValid(share)).toBe(true);

    const expiredShare = {
      ...share,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    };

    expect(isShareValid(expiredShare)).toBe(false);
  });

  it('should delete share', () => {
    const { createShare, deleteShare, getAllShares } = useShareStore.getState();

    const shareId = createShare('comic', [{ id: '1', name: 'Test' }]);
    expect(getAllShares().length).toBe(1);

    deleteShare(shareId);
    expect(getAllShares().length).toBe(0);
  });

  it('should validate password access', () => {
    const { createShare, getShare } = useShareStore.getState();

    const shareId = createShare('comic', [{ id: '1', name: 'Test' }], {
      password: 'hashedPassword123',
      title: 'Private',
    });

    const wrongShare = getShare(shareId, 'wrongPassword');
    expect(wrongShare).toBeNull();

    const correctShare = getShare(shareId, 'hashedPassword123');
    expect(correctShare).not.toBeNull();
    expect(correctShare.title).toBe('Private');
  });
});
