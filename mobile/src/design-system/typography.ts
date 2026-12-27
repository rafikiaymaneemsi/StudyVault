import { TextStyle } from 'react-native';
import { colors } from './colors';

export const typography = {
  display: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  heroTitle: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  h1: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  sectionTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  } satisfies TextStyle,
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  } satisfies TextStyle,
  bodyLarge: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '400',
    color: colors.textSecondary,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textPrimary,
  } satisfies TextStyle,
  subheadline: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textSecondary,
  } satisfies TextStyle,
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: colors.textSecondary,
  } satisfies TextStyle,
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    color: colors.textSecondary,
  } satisfies TextStyle,
  button: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.white,
  } satisfies TextStyle,
};
