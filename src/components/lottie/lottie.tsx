import {DotLottieReact} from '@lottiefiles/dotlottie-react';
import {DotLottie} from '@lottiefiles/dotlottie-web';
import wasmUrl from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url';
import {FC, useCallback, useEffect, useState} from 'react';

import {LottieProps} from './lottie.props';
import {BASE_URL} from '../../globals';
import {Skeleton} from '../skeleton/skeleton';

DotLottie.setWasmUrl(wasmUrl);

const Lottie: FC<LottieProps> = ({src, speed, className}) => {
    const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const handlePlayer = useCallback((player: DotLottie | null) => {
        setDotLottie(player);
        if (player?.isLoaded) setIsLoading(false);
    }, []);

    useEffect(() => {
        const onLoad = () => setIsLoading(false);
        const onLoadError = ({error}: {error: Error}) => {
            console.warn('Could not load Lottie animation.', error);
            setIsLoading(false);
        };

        dotLottie?.addEventListener('load', onLoad);
        dotLottie?.addEventListener('loadError', onLoadError);

        return () => {
            dotLottie?.removeEventListener('load', onLoad);
            dotLottie?.removeEventListener('loadError', onLoadError);
        };
    }, [dotLottie]);

    return (
        <Skeleton isLoading={isLoading} className={className}>
            <DotLottieReact
                src={BASE_URL + src}
                loop={true}
                autoplay={true}
                speed={speed}
                dotLottieRefCallback={handlePlayer}
            />
        </Skeleton>
    );
};

export default Lottie;
