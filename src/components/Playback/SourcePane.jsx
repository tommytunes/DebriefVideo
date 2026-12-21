import { useVideo } from '../../contexts/VideoContext';
import VideoOverlay from './VideoOverlay';
import GoogleMap from '../Map/GoogleMap';
import VideoOverlaySelection from '../PlayerOptions/VideoOverlaySelection';
import TelemetryGraphs from '../Graphs/TelemetryGraphs';
import GraphOptions from '../Graphs/GraphOptions';
import VideoTimestampVariation from './VideoTimestampVariation';
import VRPlayback from './VRPlayback';
import NotesPane from '../Notes/NotesPane';
import { useState } from 'react';
import { RotateCw } from 'lucide-react';

// One playback pane: map, telemetry graphs, a video, or black when there's no video.
const SourcePane = ({ groupId, group, video, offset, isGap, videoRef, visible, absoluteTime, isPlaying }) => {
    const { dispatch } = useVideo();
    const cls = "relative h-full w-full overflow-hidden";
    const [angle, setAngle] = useState(0);
    const sideways = angle % 180 !== 0;
    const overlay = (
        <>
            <VideoOverlay absoluteTime={absoluteTime}/>
            <div className='absolute top-2 right-2'><VideoOverlaySelection /></div>
        </>
    );

    if (groupId === 'map') return (
        <div key="map" className={`${cls} bg-black`}>
            <GoogleMap absoluteTime={absoluteTime}/>
        </div>
    );

    if (groupId === 'graph') return (
        <div key="graph" className={cls}>
            <TelemetryGraphs absoluteTime={absoluteTime}/>
            <div className='absolute top-2 right-2'><GraphOptions /></div>
        </div>
    );

    if (groupId === 'notes') return (
        <div key="notes" className={cls}>
            <NotesPane absoluteTime={absoluteTime} />
        </div>
    )

    if (isGap || !video || !visible) return (
        <div key="gap" className={`${cls} bg-black`}>
            <video className="w-full h-full object-contain"/>
            {overlay}
        </div>
    );

    return (
        // containerType 'size' lets the rotated video size itself in cqw/cqh units of this pane.
        <div key="video" className={`${cls} bg-black`} style={{ containerType: 'size' }}>
            {group?.is360
                ? <VRPlayback
                    videoRef={videoRef}
                    src={video.url}
                    offsetInVideo={offset}
                    isPlaying={isPlaying}
                    muted={group.muted}
                  />
                : <video
                    ref={videoRef}
                    src={video.url}
                    className="absolute top-1/2 left-1/2 object-contain"
                    style={{
                        // Sideways: swap width/height so the turned video fits the pane instead of being cropped.
                        width: sideways ? '100cqh' : '100%',
                        height: sideways ? '100cqw' : '100%',
                        transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                    }}
                    preload='auto'
                    muted={group.muted}
                    onError={() => dispatch({ type: 'SET_VIDEO_MISSING', payload: { vidGroupId: groupId, vidId: video.id, missingVid: true } })}
                  />}
            {overlay}
            <div className='absolute z-10 top-3 right-10 flex gap-2 items-start'>
                {!group?.is360 && (
                    <button
                        onClick={() => setAngle(a => (a + 90) % 360)}
                        aria-label='Rotate video'
                        title='Rotate video'
                    >
                        <RotateCw className='text-blue-500'/>
                    </button>
                )}
                <VideoTimestampVariation videoId={video.id} groupId={groupId}/>
            </div>
        </div>
    );
};

export default SourcePane;
