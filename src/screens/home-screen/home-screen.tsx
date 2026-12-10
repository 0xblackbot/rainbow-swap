import {memo, useEffect, useLayoutEffect} from 'react';
import {
    cssTransition,
    ToastContainer,
    type ToastTransitionProps
} from 'react-toastify';

import {Footer} from '../../components/footer/footer';
import {Header} from '../../components/header/header';
import {SwapScreen} from '../../components/swap-form/swap-form';
import {ModalsProvider} from '../../contexts/modals/modals.provider';
import {SwapFormProvider} from '../../contexts/swap-form/swap-form.provider';
import {INIT_DATA, IS_TMA, UNSAFE_INIT_DATA} from '../../globals';
import {useTrackPageView} from '../../hooks/use-analytics.hook';
import {useUpdateAssetsList} from '../../hooks/use-update-assets-list.hook';
import {useUpdatePendingSwap} from '../../hooks/use-update-pending-swap.hook';
import {useUpdateRainbowWithdrawal} from '../../hooks/use-update-rainbow-withdrawal.hook';
import {useWalletAddress} from '../../hooks/use-wallet-address.hook';
import {useDispatch} from '../../store';
import {
    loadBalancesActions,
    loadUserAuthActions,
    loadWalletDataActions
} from '../../store/wallet/wallet-actions';
import {EMPTY_WALLET_DATA} from '../../types/get-wallet-data.type';

const AnimatedToast = cssTransition({
    enter: 'rainbow-toast-enter',
    exit: 'rainbow-toast-exit',
    collapse: false
});

const ToastTransition = (props: ToastTransitionProps) => {
    const {isIn, nodeRef, preventExitTransition} = props;

    useLayoutEffect(() => {
        const toast = nodeRef.current;
        if (isIn || !toast) return;

        toast.style.setProperty(
            '--toast-closed-margin',
            `${-toast.getBoundingClientRect().height}px`
        );

        // Keep a swiped toast hidden while the remaining toasts move up.
        if (preventExitTransition) {
            toast.style.visibility = 'hidden';
        }
    }, [isIn, nodeRef, preventExitTransition]);

    return <AnimatedToast {...props} preventExitTransition={false} />;
};

export const HomeScreen = memo(() => {
    const dispatch = useDispatch();

    const walletAddress = useWalletAddress();

    useTrackPageView('Home');
    useUpdateAssetsList();
    useUpdatePendingSwap();
    useUpdateRainbowWithdrawal();

    useEffect(() => {
        if (walletAddress) {
            // load wallet related data
            dispatch(loadBalancesActions.submit(walletAddress));
            dispatch(
                loadWalletDataActions.submit({
                    address: walletAddress,
                    initData: INIT_DATA,
                    refParent: UNSAFE_INIT_DATA.refParent
                })
            );
        } else {
            // save new user
            if (IS_TMA) {
                dispatch(
                    loadUserAuthActions.submit({
                        initData: INIT_DATA,
                        refParent: UNSAFE_INIT_DATA.refParent
                    })
                );
            }

            // reset wallet related data
            dispatch(loadBalancesActions.success({}));
            dispatch(loadWalletDataActions.success(EMPTY_WALLET_DATA));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [walletAddress]);

    return (
        <SwapFormProvider>
            <ModalsProvider>
                <ToastContainer
                    position="top-center"
                    transition={ToastTransition}
                    role="status"
                    hideProgressBar
                    closeButton={false}
                    pauseOnHover={false}
                    pauseOnFocusLoss={false}
                    closeOnClick={true}
                    draggablePercent={40}
                />
                <Header />
                <SwapScreen />
                <Footer />
            </ModalsProvider>
        </SwapFormProvider>
    );
});
