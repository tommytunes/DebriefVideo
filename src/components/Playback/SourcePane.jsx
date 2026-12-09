import { useVideo } from '../../contexts/VideoContext';
import VideoOverlay from './VideoOverlay';
import GoogleMap from '../Map/GoogleMap';
import VideoOverlaySelection from '../PlayerOptions/VideoOverlaySelection';
import TelemetryGraphs from '../Graphs/TelemetryGraphs';
import GraphOptions from '../Graphs/GraphOptions';
import VideoTimestampVariation from './VideoTimestampVariation';
import VRPlayback from './VRPlayback';
import NotesPane from '../Notes/NotesPane';

// One playback pane: map, telemetry graphs, a video, or black when there's no video.
const SourcePane = ({ groupId, group, video, offset, isGap, videoRef, visible, absoluteTime, isPlaying }) => {
    const { dispatch } = useVideo();
    const cls = "relative h-full w-full overflow-hidden";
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
        <div key="video" className={`${cls} bg-black`}>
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
                    className="w-full h-full object-contain"
                    preload='auto'
                    muted={group.muted}
                    onError={() => dispatch({ type: 'SET_VIDEO_MISSING', payload: { vidGroupId: groupId, vidId: video.id, missingVid: true } })}
                  />}
            {overlay}
            <VideoTimestampVariation videoId={video.id} groupId={groupId}/>
        </div>
    );
};

export default SourcePane;
