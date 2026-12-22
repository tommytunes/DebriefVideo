import { useVideo } from "../../contexts/VideoContext";
import {useMap} from '@vis.gl/react-google-maps';
import { windDirection } from "../../utils/windDirection";
import { useEffect } from "react";


const WindHeadingInput = ({absoluteTime}) => {
    const map = useMap();

    const { state, dispatch } = useVideo();
    const windTel = state.dataGroups.find(g => g.type === 'wind')?.data?.telemetry;
    const minute = Math.floor(absoluteTime / 60_000);

    // Average the 10 min of wind data before the playback position, refreshed once per minute of playback.
    useEffect(() => {
        if (!map || !windTel?.length) return;
        const wind = windDirection(windTel, absoluteTime, 10 * 60 * 1000);
        if (wind === null) return;
        const heading = Math.round(wind) % 360;
        dispatch({ type: 'SET_WIND_DIRECTION', payload: heading });
        map.setHeading(heading);
        // absoluteTime left out on purpose: it changes every frame, minute is enough
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [windTel, map, minute]);

    const handleWindHeading = (e) => {
        if (!map) return;
        const newHeading = Number(e.target.value);
        dispatch({type: 'SET_WIND_DIRECTION', payload: newHeading });
        map.setHeading(newHeading);
    }

    
    return (
        <div className='flex flex-col absolute z-10 left-2.5 top-2.5'>
            <p className='text-xs'>Wind Direction:</p> 
            <input className='input w-25' type='number' value={state.map.windDirection} onChange={handleWindHeading}/> 
        </div>  
    );
}

export default WindHeadingInput;