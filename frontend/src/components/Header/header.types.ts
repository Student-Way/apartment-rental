import { type SvgIconComponent } from '@mui/icons-material';

export interface NavItem {
  id: string;
  label: string;
  icon?: SvgIconComponent;
  href?: string;
}