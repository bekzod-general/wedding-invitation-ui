import React, {useEffect, useState, useRef, useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import confetti from 'canvas-confetti';
import {Language, Wish} from '../data/weddingData';
import {useParallaxTilt} from '../hooks/useParallaxTilt';
import {useScrollReveal} from '../hooks/useScrollReveal';
import {Clock, Heart, MessageCircle, Send, Sparkles, X,} from 'lucide-react';

interface GuestbookSectionProps {
    language?: Language;
}

export const GuestbookSection: React.FC<GuestbookSectionProps> = () => {
    const {t, i18n} = useTranslation();

    const [wishes, setWishes] = useState<Wish[]>([]);
    const [myPendingWishes, setMyPendingWishes] = useState<Wish[]>([]);
    const [name, setName] = useState('');
    const [relationship, setRelationship] = useState('friends');
    const [message, setMessage] = useState('');
    const [virtualGift, setVirtualGift] = useState('💍');
    const [likedWishes, setLikedWishes] = useState<Record<string, boolean>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sendStatus, setSendStatus] = useState<'slow' | 'failed' | null>(null);
    const [wallStatus, setWallStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
    const confirmation = useRef<HTMLDialogElement>(null);
    const [submittedWishPreview, setSubmittedWishPreview] = useState<Wish | null>(null);

    useEffect(() => {
        if (submittedWishPreview) confirmation.current?.showModal();
    }, [submittedWishPreview]);

    const formCardRef = useParallaxTilt<HTMLDivElement>({maxRotation: 4, scale: 1.01});

    // Scroll Reveal triggers
    const headerReveal = useScrollReveal<HTMLDivElement>({threshold: 0.1});
    const formReveal = useScrollReveal<HTMLDivElement>({threshold: 0.08});
    const wallReveal = useScrollReveal<HTMLDivElement>({threshold: 0.06});

    const relationshipOptions = [
        {id: 'groom', label: t('wishes.relGroom')},
        {id: 'bride', label: t('wishes.relBride')},
        {id: 'friends', label: t('wishes.relFriends')},
        {id: 'relatives', label: t('wishes.relRelatives')},
        {id: 'colleagues', label: t('wishes.relColleagues')},
    ];

    const giftOptions = ['💍', '🥂', '🕊️', '💐', '❤️'];

    // Load Firestore only as guests approach the guestbook.
    const nearby = useScrollReveal<HTMLElement>({
        threshold: 0,
        rootMargin: '600px',
        revealOnReducedMotion: false,
    });
    useEffect(() => {
        if (!nearby.isRevealed) return;
        let disposed = false;
        let unsubscribe: (() => void) | undefined;
        const unavailable = () => {
            if (!disposed) setWallStatus('unavailable');
        };
        import('../lib/firebase').then(({subscribeToApprovedWishes}) => {
            if (disposed) return;
            unsubscribe = subscribeToApprovedWishes(items => {
                setWishes(items);
                setWallStatus('ready');
            }, unavailable);
        }).catch(unavailable);
        return () => {
            disposed = true;
            unsubscribe?.();
        };
    }, [nearby.isRevealed]);

    const getRelationshipLabel = (item: Wish) => {
        if (item.relationshipKey) {
            switch (item.relationshipKey) {
                case 'groom':
                    return t('wishes.relGroom');
                case 'bride':
                    return t('wishes.relBride');
                case 'friends':
                    return t('wishes.relFriends');
                case 'relatives':
                    return t('wishes.relRelatives');
                case 'colleagues':
                    return t('wishes.relColleagues');
                default:
                    return item.relationshipKey;
            }
        }
        return item.relationship;
    };

    const dateFormat = useMemo(() => new Intl.DateTimeFormat(i18n.language, {
        timeZone: 'Asia/Tashkent', day: 'numeric', month: 'short', year: 'numeric',
    }), [i18n.language]);

    const getDateDisplay = (item: Wish) =>
        typeof item.createdAt === 'number' ? dateFormat.format(item.createdAt) : t('wishes.justNow');

    const handleAddWish = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !message.trim() || isSubmitting) return;

        setIsSubmitting(true);
        setSendStatus(null);
        const timer = window.setTimeout(() => setSendStatus('slow'), 6000);

        const initials = name
            .trim()
            .split(/\s+/)
            .map((part) => part[0]?.toUpperCase())
            .filter(Boolean)
            .slice(0, 2)
            .join('');

        try {
            const {submitGuestWish} = await import('../lib/firebase');
            const result = await submitGuestWish({
                name: name.trim(),
                initials: initials || 'BP',
                relationshipKey: relationship,
                message: message.trim(),
                virtualGift,
            });

            const newPendingWish: Wish = {
                id: result.id,
                name: name.trim(),
                initials: initials || 'BP',
                relationshipKey: relationship,
                message: `${virtualGift} ${message.trim()}`,
                dateType: 'justNow',
                hearts: 1,
                status: 'pending',
                createdAt: Date.now(),
            };

            // Keep in local pending state so author sees their own wish immediately
            setMyPendingWishes((prev) => [newPendingWish, ...prev]);
            setSubmittedWishPreview(newPendingWish);
            setSendStatus(null);

            setName('');
            setMessage('');
        } catch {
            setSendStatus('failed');
            return;
        } finally {
            window.clearTimeout(timer);
            setIsSubmitting(false);
        }

        const touch = window.matchMedia('(pointer: coarse)').matches;
        confetti({
            disableForReducedMotion: true,
            particleCount: touch ? 18 : 32,
            spread: 75,
            origin: {y: 0.7},
            colors: ['#C6A15B', '#FBF7EF', '#E0C078', '#B8934C'],
            shapes: ['star', 'circle'],
            ticks: touch ? 90 : 150,
            zIndex: 9999,
        });
    };

    const handleToggleHeart = (wishId: string) => {
        const isCurrentlyLiked = likedWishes[wishId];
        setLikedWishes((prev) => ({...prev, [wishId]: !isCurrentlyLiked}));

        // Optimistic local UI update
        setWishes((prev) =>
            prev.map((item) => {
                if (item.id === wishId) {
                    return {
                        ...item,
                        hearts: isCurrentlyLiked ? Math.max(1, item.hearts - 1) : item.hearts + 1,
                    };
                }
                return item;
            })
        );

        // Sync to Firestore
        void import('../lib/firebase').then(({toggleWishHeart}) =>
            toggleWishHeart(wishId, isCurrentlyLiked ? -1 : 1)
        );
    };

    // Filter out any pending wish that has been approved and appeared in remote wishes
    const visiblePendingWishes = useMemo(() => {
        if (!myPendingWishes.length) return myPendingWishes;
        const approvedIds = new Set(wishes.map(wish => wish.id));
        return myPendingWishes.filter(wish => !approvedIds.has(wish.id));
    }, [wishes, myPendingWishes]);

    return (
        <section
            ref={nearby.ref}
            id="wishes" tabIndex={-1}
            className="relative pt-24 pb-12 px-4 sm:px-6 w-full overflow-x-hidden flex flex-col items-center"
        >
            <div className="w-full max-w-xl mx-auto">
                {/* Section Header with Scroll Reveal */}
                <div
                    ref={headerReveal.ref}
                    className={`text-center mb-8 scroll-reveal ${
                        headerReveal.isRevealed ? 'is-revealed' : ''
                    }`}
                >
                    <p className="text-xs sm:text-sm uppercase tracking-widest text-gold font-sans font-semibold mb-1.5 reveal-stagger-1">
                        {t('wishes.badge')}
                    </p>

                    <h2 className="section-title mb-3">
                        {t('wishes.title')}
                    </h2>

                    <p className="invitation-quote max-w-md mx-auto">
                        {t('wishes.subtitle')}
                    </p>
                </div>

                {/* Wish Submission Form Card with Scroll Reveal & 3D Tilt */}
                <div
                    ref={formReveal.ref}
                    className={`scroll-reveal ${formReveal.isRevealed ? 'is-revealed' : ''}`}
                >
                    <div
                        ref={formCardRef}
                        className="glass-card-elevated interactive-tilt p-6 sm:p-7 mb-8 relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-5 pb-2.5 border-b border-gold/20">
              <span className="text-xs sm:text-sm uppercase tracking-widest text-gold font-bold">
                {t('wishes.boxTitle')}
              </span>
                            <span
                                className="text-[10px] sm:text-xs uppercase tracking-wider text-champagne-muted rounded-full bg-surface-lowest px-2.5 py-1 border border-gold/30 font-sans">
                {t('wishes.boxBadge')}
              </span>
                        </div>

                        <form onSubmit={handleAddWish}>
                            <fieldset disabled={isSubmitting} className="space-y-5 min-w-0">
                                {/* Name Input */}
                                <div>
                                    <label htmlFor="guest-name"
                                        className="block text-xs sm:text-sm uppercase tracking-wider text-champagne-muted font-sans font-medium mb-2">
                                        {t('wishes.fullNameLabel')}
                                    </label>
                                    <input
                                        id="guest-name" autoComplete="name"
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder={t('wishes.namePlaceholder')}
                                        className="w-full rounded-2xl px-4 py-3 bg-surface-lowest/80 border border-gold/40 text-champagne placeholder-champagne-muted text-base focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
                                    />
                                </div>

                                {/* Relationship Selector */}
                                <div>
                                    <label
                                        className="block text-xs sm:text-sm uppercase tracking-wider text-champagne-muted font-sans font-medium mb-2">
                                        {t('wishes.relation')}
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {relationshipOptions.map((opt) => {
                                            const isSelected = relationship === opt.id;
                                            return (
                                                <button
                                                    key={opt.id}
                                                    type="button"
                                                    onClick={() => setRelationship(opt.id)}
                                                    className={`rounded-full py-2.5 px-2 text-xs sm:text-sm border transition-all text-center break-words ${
                                                        isSelected
                                                            ? 'bg-velvet border-gold text-gold font-semibold shadow-gold-subtle scale-[1.02]'
                                                            : 'bg-surface-lowest/70 text-champagne-muted border-gold/25 hover:border-gold/50'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Message Area */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label htmlFor="guest-message"
                                            className="text-xs sm:text-sm uppercase tracking-wider text-champagne-muted font-sans font-medium">
                                            {t('wishes.messageLabel')}
                                        </label>
                                        <span className="text-xs sm:text-sm text-gold/90 italic font-serif">
                        {t('wishes.blessingTag')}
                      </span>
                                    </div>
                                    <textarea
                                        id="guest-message"
                                        required
                                        rows={3}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder={t('wishes.messagePlaceholder')}
                                        className="w-full rounded-2xl px-4 py-3 bg-surface-lowest/80 border border-gold/40 text-champagne placeholder-champagne-muted text-base focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all resize-none"
                                    />
                                </div>

                                {/* Virtual Gift / Celebration Emojis */}
                                <div>
                                    <label
                                        className="block text-xs sm:text-sm uppercase tracking-wider text-champagne-muted font-sans font-medium mb-2">
                                        {t('wishes.virtualGift')}
                                    </label>
                                    <div
                                        className="grid grid-cols-5 rounded-2xl p-1.5 bg-surface-lowest/60 border border-gold/30">
                                        {giftOptions.map((gift) => (
                                            <button
                                                key={gift}
                                                type="button"
                                                onClick={() => setVirtualGift(gift)}
                                                className={`text-xl sm:text-2xl py-2 rounded-full transition-all ${
                                                    virtualGift === gift
                                                        ? 'scale-110 bg-velvet ring-1 ring-gold shadow-gold-subtle'
                                                        : 'opacity-70 hover:opacity-100 hover:scale-110'
                                                }`}
                                            >
                                                {gift}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {sendStatus && (
                                    <p role="status" className="text-sm text-champagne">
                                        {t(`wishes.${sendStatus}`)}
                                    </p>
                                )}
                                {/* Send Button */}
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !name.trim() || !message.trim()}
                                    className={`w-full py-4 px-4 bg-gold-foil text-base flex items-center justify-center gap-2 cursor-pointer ${
                                        isSubmitting ? 'opacity-75 cursor-wait' : ''
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span
                                                className="w-4 h-4 border-2 border-void border-t-transparent rounded-full animate-spin"/>
                                            <span>{t('wishes.submitting')}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4 text-void"/>
                                            <span>{t(sendStatus === 'failed' ? 'wishes.retry' : 'wishes.sendButton')}</span>
                                        </>
                                    )}
                                </button>
                            </fieldset>
                        </form>
                    </div>
                </div>

                {/* Wishes Display Wall with Staggered Scroll Reveal */}
                <div
                    ref={wallReveal.ref}
                    className={`mb-8 scroll-reveal ${wallReveal.isRevealed ? 'is-revealed' : ''}`}
                >
                    <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-gold/20">
            <span className="text-sm sm:text-base uppercase tracking-widest text-gold font-bold">
              {t('wishes.wallTitle')}
            </span>
                        <span
                            className="text-xs text-champagne-muted rounded-full bg-surface-lowest px-2.5 py-1 border border-gold/30">
              {wishes.length + visiblePendingWishes.length} {t('wishes.countSuffix')}
            </span>
                    </div>

                    <div className="space-y-3.5">
                        {/* 1. Submitting Guest's Pending Wishes (Displayed to the author with pending approval status) */}
                        {visiblePendingWishes.map((item) => (
                            <div
                                key={item.id}
                                className="glass-card-elevated [overflow-wrap:anywhere] p-5 relative transition-all animate-fade-in"
                            >
                                <div className="flex items-start justify-between gap-3 mb-2.5">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="rounded-full w-10 h-10 border border-gold/50 bg-velvet flex items-center justify-center font-serif text-sm text-gold font-bold flex-shrink-0 shadow-sm">
                                            {item.initials || 'BP'}
                                        </div>
                                        <div>
                                            <h4 className="font-serif text-base text-champagne font-medium leading-tight">
                                                {item.name}
                                            </h4>
                                            {(item.relationshipKey || item.relationship) && (
                                                <span
                                                    className="text-xs uppercase tracking-wider text-gold/90 font-sans block mt-0.5">
                          {getRelationshipLabel(item)}
                        </span>
                                            )}
                                        </div>
                                    </div>

                                    <span
                                        className="rounded-full inline-flex items-center gap-1.5 text-[10px] sm:text-xs text-gold bg-gold/20 border border-gold/40 px-2.5 py-1 font-sans">
                    <Clock className="w-3.5 h-3.5 animate-pulse"/>
                    <span>{t('wishes.pendingBadge')}</span>
                  </span>
                                </div>

                                <p className="font-sans text-sm sm:text-base text-champagne-muted font-light leading-relaxed mb-1 italic pl-13">
                                    "{item.message}"
                                </p>
                            </div>
                        ))}

                        {/* 2. Approved Public Wishes */}
                        {wishes.map((item, idx) => {
                            const isLiked = likedWishes[item.id];
                            const staggerClass =
                                idx === 0
                                    ? 'reveal-stagger-1'
                                    : idx === 1
                                        ? 'reveal-stagger-2'
                                        : idx === 2
                                            ? 'reveal-stagger-3'
                                            : '';
                            return (
                                <div
                                    key={item.id}
                                    className={`glass-card [overflow-wrap:anywhere] p-5 relative transition-all hover:border-gold/60 hover:scale-[1.008] ${staggerClass}`}
                                >
                                    <div className="flex items-start justify-between gap-3 mb-2.5">
                                        {/* Author with Initials Badge */}
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="rounded-full w-10 h-10 border border-gold/50 bg-velvet flex items-center justify-center font-serif text-sm text-gold font-bold flex-shrink-0 shadow-sm">
                                                {item.initials || 'BP'}
                                            </div>
                                            <div>
                                                <h4 className="font-serif text-base text-champagne font-medium leading-tight">
                                                    {item.name}
                                                </h4>
                                                {(item.relationshipKey || item.relationship) && (
                                                    <span
                                                        className="text-xs uppercase tracking-wider text-gold/90 font-sans block mt-0.5">
                            {getRelationshipLabel(item)}
                          </span>
                                                )}
                                            </div>
                                        </div>

                                        <span className="text-xs text-champagne-muted font-sans whitespace-nowrap">
                      {getDateDisplay(item)}
                    </span>
                                    </div>

                                    <p className="font-sans text-sm sm:text-base text-champagne-muted font-light leading-relaxed mb-3.5 italic pl-13">
                                        "{item.message}"
                                    </p>

                                    <div className="flex items-center justify-end">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleHeart(item.id)}
                                            className={`rounded-full inline-flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm border transition-all active:scale-90 cursor-pointer ${
                                                isLiked
                                                    ? 'bg-velvet border-gold text-gold shadow-gold-subtle scale-105'
                                                    : 'bg-surface-lowest/60 border-gold/25 text-champagne-muted hover:border-gold/50'
                                            }`}
                                            aria-label={t('wishes.heart')}
                                            aria-pressed={isLiked}
                                        >
                                            <Heart
                                                className={`w-4 h-4 transition-transform ${
                                                    isLiked ? 'text-gold fill-gold scale-110' : 'text-champagne-muted'
                                                }`}
                                            />
                                            <span className="font-sans text-xs sm:text-sm">{item.hearts}</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {wishes.length === 0 && visiblePendingWishes.length === 0 && (
                        <div className="text-center py-8 text-champagne-muted text-sm">
                            <MessageCircle className="w-7 h-7 text-gold/40 mx-auto mb-2"/>
                            <p>{t(wallStatus === 'ready' ? 'wishes.empty' : `wishes.${wallStatus}`)}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Luxury Royal Confirmation Modal */}
            {submittedWishPreview && (
                <dialog ref={confirmation} aria-labelledby="wish-confirmation"
                    onClose={() => setSubmittedWishPreview(null)}
                    className="m-auto rounded-3xl w-[calc(100%-2rem)] max-w-md bg-transparent text-champagne backdrop:bg-void/65 backdrop:backdrop-blur-md">
                    <div
                        className="relative w-full max-w-md max-h-full overflow-y-auto break-words glass-card-elevated p-6 sm:p-7 text-center">
                        {/* Close Button */}
                        <button
                            onClick={() => confirmation.current?.close()}
                            className="absolute top-3.5 right-3.5 text-champagne-muted hover:text-gold p-1 transition-colors cursor-pointer"
                            aria-label={t('wishes.closeModal')}
                        >
                            <X className="w-5 h-5"/>
                        </button>

                        {/* Glowing Icon */}
                        <div
                            className="w-16 h-16 rounded-full bg-velvet border-2 border-gold/80 mx-auto mb-3.5 flex items-center justify-center shadow-gold-glow animate-float-gentle">
                            <Sparkles className="w-8 h-8 text-gold animate-pulse"/>
                        </div>

                        <p className="text-xs uppercase tracking-widest text-gold font-sans font-semibold mb-1">
                            23.01.2027 • BEKZOD &amp; PARVINA
                        </p>

                        <h3 id="wish-confirmation" className="font-serif text-2xl text-gold-shimmer font-normal mb-3">
                            {t('wishes.pendingNoticeTitle', {name: submittedWishPreview.name})}
                        </h3>

                        <p className="text-xs sm:text-sm text-champagne-muted font-light leading-relaxed mb-5">
                            {t('wishes.pendingNoticeDesc')}
                        </p>

                        {/* Preview of the submitted wish */}
                        <div className="rounded-2xl bg-surface-container/70 border border-gold/30 p-3.5 text-left mb-6">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-serif text-sm text-champagne font-medium">
                  {submittedWishPreview.name}
                </span>
                                <span
                                    className="rounded-full inline-flex items-center gap-1 text-[10px] text-gold font-sans uppercase tracking-wider bg-gold/15 border border-gold/30 px-2 py-0.5">
                  <Clock className="w-3 h-3"/>
                                    {t('wishes.pendingBadge')}
                </span>
                            </div>
                            <p className="text-xs sm:text-sm text-champagne-muted italic">
                                "{submittedWishPreview.message}"
                            </p>
                        </div>

                        {/* Close/Acknowledge Button */}
                        <button
                            type="button"
                            onClick={() => confirmation.current?.close()}
                            className="w-full py-3.5 px-6 bg-gold-foil text-base"
                        >
                            {t('wishes.closeModal')}
                        </button>
                    </div>
                </dialog>
            )}
        </section>
    );
};
