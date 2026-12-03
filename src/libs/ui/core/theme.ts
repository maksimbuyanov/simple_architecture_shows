/** Тема UI-кита: framework-agnostic токены, адаптер маппит их на конкретный движок */
export type UiTheme = {
	primaryColor?: string;
};

export const defaultUiTheme: UiTheme = {
	primaryColor: "blue",
};
