export const fakeWaiter = async <T>(truthPromise: Promise<T>, delay = 500) => {
	const fake = new Promise((resolve) => setTimeout(resolve, delay));
	const [res] = await Promise.all([truthPromise, fake]);
	return res;
};
