import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  LayoutAnimation,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

const styles = StyleSheet.create({
  container: {
    left: 0,
    right: 0,
    bottom: 0,
  },
});

const DEFAULT_ANIMATION_CONFIG = {
  duration: 500,
  create: {
    duration: 300,
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
  update: {
    type: LayoutAnimation.Types.spring,
    springDamping: 200,
  },
};

const noop = () => null;

function getKeyboardSpace(frames, topSpacing) {
  if (!frames || !frames.endCoordinates) {
    return null;
  }

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  const inPortrait = Math.abs(screenWidth - frames.endCoordinates.width) < 5;
  const effectiveScreenHeight = inPortrait ? screenHeight : screenWidth;

  return effectiveScreenHeight - frames.endCoordinates.screenY + topSpacing;
}

export default function KeyboardSpacer({
  topSpacing = 0,
  onToggle = noop,
  style,
  animationConfig = DEFAULT_ANIMATION_CONFIG,
}) {
  const [keyboardSpace, setKeyboardSpace] = useState(0);
  const isKeyboardOpenedRef = useRef(false);

  const setKeyboardState = useCallback(
    (isKeyboardOpened, nextKeyboardSpace) => {
      if (isKeyboardOpenedRef.current !== isKeyboardOpened) {
        LayoutAnimation.configureNext(animationConfig);
        isKeyboardOpenedRef.current = isKeyboardOpened;
      }

      setKeyboardSpace(nextKeyboardSpace);
      onToggle(isKeyboardOpened, nextKeyboardSpace);
    },
    [animationConfig, onToggle],
  );

  const updateKeyboardSpace = useCallback(
    frames => {
      const nextKeyboardSpace = getKeyboardSpace(frames, topSpacing);

      if (nextKeyboardSpace == null) {
        return;
      }

      setKeyboardState(true, nextKeyboardSpace);
    },
    [setKeyboardState, topSpacing],
  );

  const resetKeyboardSpace = useCallback(() => {
    setKeyboardState(false, 0);
  }, [setKeyboardState]);

  useEffect(() => {
    const updateListener = Platform.OS === 'android' ? 'keyboardDidShow' : 'keyboardWillShow';
    const resetListener = Platform.OS === 'android' ? 'keyboardDidHide' : 'keyboardWillHide';
    const subscriptions = [
      Keyboard.addListener(updateListener, updateKeyboardSpace),
      Keyboard.addListener(resetListener, resetKeyboardSpace),
    ];

    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
  }, [resetKeyboardSpace, updateKeyboardSpace]);

  return <View style={[styles.container, { height: keyboardSpace }, style]} />;
}
