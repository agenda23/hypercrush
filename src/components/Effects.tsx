import { EffectComposer, Bloom } from '@react-three/postprocessing';

export const Effects = () => {
    return (
        <EffectComposer>
            {/* Bloom Only - Vector Glow */}
            {/* Bloom Only - Vector Glow */}
            <Bloom
                mipmapBlur={true}
                luminanceThreshold={0} // Glow everything equally (uniformity)
                intensity={0.4} // Moderate glow to keep details
                radius={0.3} // Sharp
            />
        </EffectComposer>
    );
};
