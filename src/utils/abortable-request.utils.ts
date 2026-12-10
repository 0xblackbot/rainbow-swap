import {Observable} from 'rxjs';

export const fromAbortableRequest = <T>(
    request: (signal: AbortSignal) => Promise<T>
) =>
    new Observable<T>(subscriber => {
        const controller = new AbortController();
        void request(controller.signal).then(
            result => {
                subscriber.next(result);
                subscriber.complete();
            },
            error => subscriber.error(error)
        );

        return () => controller.abort();
    });
