import { useVideo } from '../../contexts/VideoContext';
import { FindActiveVideo } from '../../utils/FindActiveVideo';
import { FindTimelineStart } from '../../utils/FindTimelineStart';
import { usePlayback } from '../../hooks/usePlayback';
import { useRef, useEffect, useState } from 'react';
import { useMasterClock } from '../../hooks/useMasterClock';
import SourcePane from './SourcePane';

const VideoPlayback = () => {
    const { state, dispatch } = useVideo();
    const { currentTime, isPlaying } = usePlayback();
    const videoRef1 = useRef(null);
    const videoRef2 = useRef(null);
    const videoRef3 = useRef(null);

    const containerRef = useRef(null);
    const rightRef = useRef(null);
    const [splitRatio, setSplitRatio] = useState(0.5);   // left | right
    const [splitRatioV, setSplitRatioV] = useState(0.5); // right: top / bottom
    const dragAxis = useRef(null);                        // 'x' | 'y' | null

    const handlePointerDown = (axis) => (e) => {
        dragAxis.current = axis;
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e) => {
        if (!dragAxis.current) return;
        if (dragAxis.current === 'x') {
            const rect = containerRef.current.getBoundingClientRect();
            setSplitRatio(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
        } else {
            const rect = rightRef.current.getBoundingClientRect();
            setSplitRatioV(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
        }
    };

    const handlePointerUp = () => { dragAxis.current = null; };

    const timelineStart = FindTimelineStart(state.videoGroups, state.audioGroups, state.dataGroups);
    const absoluteTime = timelineStart + (state.currentTime * 1000);
    const timelineStartRef = useRef(timelineStart);
    const isSeekingRef = useRef(state.isSeeking.seeking);
    const isDraggingTimelineRef = useRef(state.isDragging);

    const group1 = state.videoGroups.find(group => group.id === state.groupIdVideo1);
    const group2 = state.videoGroups.find(group => group.id === state.groupIdVideo2);
    const group3 = state.videoGroups.find(group => group.id === state.groupIdVideo3);

    const { video: video1, offsetInVideo: offsetInVideo1, isGap: isGap1 } = FindActiveVideo(group1, currentTime, timelineStart);
    const { video: video2, offsetInVideo: offsetInVideo2, isGap: isGap2 } = FindActiveVideo(group2, currentTime, timelineStart);
    const { video: video3, offsetInVideo: offsetInVideo3, isGap: isGap3 } = FindActiveVideo(group3, currentTime, timelineStart);

    const offset1Ref = useRef(0);
    const offset2Ref = useRef(0);
    const offset3Ref = useRef(0);
    const isGap1Ref = useRef(true);
    const isGap2Ref = useRef(true);
    const isGap3Ref = useRef(true);
    const isPlayingRef = useRef(false);
    const clockSourcesRef = useRef([]);

    offset1Ref.current = offsetInVideo1;
    offset2Ref.current = offsetInVideo2;
    offset3Ref.current = offsetInVideo3;
    isGap1Ref.current = isGap1;
    isGap2Ref.current = isGap2;
    isGap3Ref.current = isGap3;
    isPlayingRef.current = isPlaying;
    isSeekingRef.current = state.isSeeking.seeking;
    timelineStartRef.current = timelineStart;
    isDraggingTimelineRef.current = state.isDragging;

    clockSourcesRef.current = [
        {videoRef: videoRef1, isGap: isGap1, videoTimestamp: video1?.timestamp },
        {videoRef: videoRef2, isGap: isGap2, videoTimestamp: video2?.timestamp },
        {videoRef: videoRef3, isGap: isGap3, videoTimestamp: video3?.timestamp }
    ].sort( (a, b) => a.videoTimestamp - b.videoTimestamp);

    useMasterClock(state.isPlaying, dispatch, timelineStartRef, clockSourcesRef, isSeekingRef, isDraggingTimelineRef);

    // Effect 1: Play/Pause — seek to correct position then play, or pause
    useEffect(() => {
        const v1 = videoRef1.current;
        const v2 = videoRef2.current;
        const v3 = videoRef3.current;

        if (isPlaying) {
            if (v1 && !isGap1Ref.current) {
                v1.currentTime = offset1Ref.current;
                v1.play().catch(() => {});
            }
            if (v2 && !isGap2Ref.current) {
                v2.currentTime = offset2Ref.current;
                v2.play().catch(() => {});
            }
            if (v3 && !isGap3Ref.current) {
                v3.currentTime = offset3Ref.current;
                v3.play().catch(() => {});
            }
        } else {
            if (v1) { v1.pause(); }
            if (v2) { v2.pause(); }
            if (v3) { v3.pause(); }
        }
    }, [isPlaying]);

    // Effect 2: Video 1 transition — hard seek when active clip changes
    useEffect(() => {
        const v1 = videoRef1.current;
        if (!v1 || !video1) return;

        v1.currentTime = offset1Ref.current;

        if (isPlayingRef.current && !isGap1Ref.current) {
            v1.play().catch(() => {});
        }
    }, [video1?.id]);

    // Effect 3: Video 2 transition — hard seek when active clip changes
    useEffect(() => {
        const v2 = videoRef2.current;
        if (!v2 || !video2) return;

        v2.currentTime = offset2Ref.current;

        if (isPlayingRef.current && !isGap2Ref.current) {
            v2.play().catch(() => {});
        }
    }, [video2?.id]);

    // Effect 3b: Video 3 transition — hard seek when active clip changes
    useEffect(() => {
        const v3 = videoRef3.current;
        if (!v3 || !video3) return;

        v3.currentTime = offset3Ref.current;

        if (isPlayingRef.current && !isGap3Ref.current) {
            v3.play().catch(() => {});
        }
    }, [video3?.id]);

    // Effect 4: Paused scrubbing — set currentTime directly when not playing
    useEffect(() => {
        if (isPlaying && !state.isSeeking.seeking) return;

        if (videoRef1.current && video1) videoRef1.current.currentTime = offsetInVideo1;
        if (videoRef2.current && video2) videoRef2.current.currentTime = offsetInVideo2;
        if (videoRef3.current && video3) videoRef3.current.currentTime = offsetInVideo3;
        dispatch({type: 'SET_SEEKING', payload: false});

    }, [state.isSeeking.id]);


    const slots = [
        { groupId: state.groupIdVideo1, group: group1, video: video1, offset: offsetInVideo1, isGap: isGap1, videoRef: videoRef1 },
        { groupId: state.groupIdVideo2, group: group2, video: video2, offset: offsetInVideo2, isGap: isGap2, videoRef: videoRef2 },
        { groupId: state.groupIdVideo3, group: group3, video: video3, offset: offsetInVideo3, isGap: isGap3, videoRef: videoRef3 },
    ];
    const shared = { absoluteTime, isPlaying };

    return (
        <div className='flex h-full overflow-hidden' ref={containerRef} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
            <div className="h-full overflow-hidden flex" style={{width: `${splitRatio * 100}%`}}>
                <SourcePane {...slots[0]} {...shared} visible={splitRatio > 0}/>
            </div>

            <div className="w-2 bg-gray-600 hover:bg-blue-500 cursor-col-resize flex-shrink-0"
                 onPointerDown={handlePointerDown('x')} />

            <div ref={rightRef} className="flex flex-col h-full overflow-hidden" style={{width: `${(1 - splitRatio) * 100}%`}}>
                <div className="w-full overflow-hidden flex" style={{height: `${splitRatioV * 100}%`}}>
                    <SourcePane {...slots[1]} {...shared} visible={splitRatio < 1}/>
                </div>

                <div className="h-2 bg-gray-600 hover:bg-blue-500 cursor-row-resize flex-shrink-0"
                     onPointerDown={handlePointerDown('y')} />

                <div className="w-full overflow-hidden flex" style={{height: `${(1 - splitRatioV) * 100}%`}}>
                    <SourcePane {...slots[2]} {...shared} visible={splitRatio < 1 && splitRatioV < 1}/>
                </div>
            </div>
        </div>
    );
}

export default VideoPlayback;
