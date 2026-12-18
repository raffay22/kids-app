export type PaymentSettingsPayload = {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  jazzcashNumber: string;
  easypaisaNumber: string;
  proPriceDisplay: string;
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettingsPayload = {
  bankName: "Meezan Bank",
  accountTitle: "Growva Business",
  accountNumber: "",
  jazzcashNumber: "",
  easypaisaNumber: "",
  proPriceDisplay: "Rs. 1,500 / Month",
};
