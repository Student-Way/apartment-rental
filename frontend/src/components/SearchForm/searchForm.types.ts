export interface SearchFormValues {
  city: string;
  checkIn: string;
  checkOut: string;
}

export interface SearchFormProps {
  values: SearchFormValues;
  onChange: (values: SearchFormValues) => void;
  onSearch?: () => void;
}